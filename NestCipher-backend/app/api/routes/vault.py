import os
import uuid
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    User,
    Asset,
    IntegrityRecord,
    ProtectJob,
    RecoverJob,
)
from app.schemas.vault import (
    ProtectRequest,
    ProtectResponse,
    RecoverRequest,
    RecoverResponse,
    ActivityResponse,
    ProtectJobSummary,
    RecoverJobSummary,
)
from app.api.deps import get_current_user, get_optional_current_user
from app.services.stego import (
    encrypt_payload,
    decrypt_payload,
    embed_in_carrier_image,
    extract_from_carrier_image,
)
from app.services.video_stego import (
    embed_in_carrier_video,
    extract_from_carrier_video,
    detect_video_format,
    inspect_video_carrier,
)

router = APIRouter()
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post(
    "/protect",
    response_model=ProtectResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Protect and embed secret file into carrier image or video",
)
def protect_file(
    payload: ProtectRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    user = current_user or get_or_create_demo_user(db)

    # 1. Fetch file and carrier assets
    file_asset = db.query(Asset).filter(
        Asset.id == payload.file_asset_id,
        Asset.owner_id == user.id
    ).first()
    if not file_asset:
        raise HTTPException(status_code=404, detail="Secret file asset not found")

    try:
        carrier_id = payload.get_carrier_id()
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    carrier_asset = db.query(Asset).filter(
        Asset.id == carrier_id,
        Asset.owner_id == user.id
    ).first()
    if not carrier_asset:
        raise HTTPException(status_code=404, detail="Carrier asset not found")

    # Strict carrier segregation
    is_carrier_image = (
        (carrier_asset.mime_type and carrier_asset.mime_type.startswith("image/"))
        or (carrier_asset.original_filename and carrier_asset.original_filename.lower().endswith(
            (".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp")
        ))
    )
    is_carrier_video = (
        (carrier_asset.mime_type and carrier_asset.mime_type.startswith("video/"))
        or (carrier_asset.original_filename and carrier_asset.original_filename.lower().endswith(
            (".mp4", ".webm", ".mov", ".mkv", ".avi", ".m4v")
        ))
    )

    requested_type = (payload.carrier_type or ("video" if is_carrier_video else "image")).lower()

    if requested_type == "image":
        if is_carrier_video or not is_carrier_image:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Carrier must be an image file. Video files cannot be used in image carrier mode.",
            )
    elif requested_type == "video":
        if is_carrier_image or not is_carrier_video:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Carrier must be a video file. Image files cannot be used in video carrier mode.",
            )
    else:
        raise HTTPException(status_code=400, detail="Invalid carrier_type. Must be 'image' or 'video'.")

    if (
        not file_asset.storage_ref
        or not os.path.exists(file_asset.storage_ref)
        or not carrier_asset.storage_ref
        or not os.path.exists(carrier_asset.storage_ref)
    ):
        raise HTTPException(status_code=400, detail="One or more asset files are missing on storage disk")

    with open(file_asset.storage_ref, "rb") as f:
        file_bytes = f.read()

    with open(carrier_asset.storage_ref, "rb") as f:
        carrier_bytes = f.read()

    # 2. Encrypt secret file with AES-256-GCM
    try:
        package, mac_hex, salt = encrypt_payload(
            data=file_bytes,
            filename=file_asset.original_filename or "secret_payload",
            passphrase=payload.passphrase,
        )
        if requested_type == "video":
            protected_bytes = embed_in_carrier_video(
                video_bytes=carrier_bytes,
                package=package,
                salt=salt,
                filename=carrier_asset.original_filename or "",
            )
            orig_name = carrier_asset.original_filename or "carrier.mp4"
            ext = os.path.splitext(orig_name)[1].lstrip(".").lower() or "mp4"
            result_mime = "video/mp4" if ext == "mp4" else f"video/{ext}"
        else:
            protected_bytes = embed_in_carrier_image(carrier_bytes, package, salt)
            ext = "png"
            result_mime = "image/png"
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate protected {requested_type} carrier: {str(exc)}",
        )

    # 3. Save result protected asset
    result_asset_id = uuid.uuid4()
    result_filename = f"protected_{result_asset_id}.{ext}"
    result_path = os.path.join(UPLOAD_DIR, result_filename)

    with open(result_path, "wb") as f:
        f.write(protected_bytes)

    result_asset = Asset(
        id=result_asset_id,
        owner_id=user.id,
        kind="protected",
        original_filename=f"protected_{file_asset.original_filename or 'file'}.{ext}",
        mime_type=result_mime,
        size_bytes=len(protected_bytes),
        storage_ref=result_path,
    )
    db.add(result_asset)

    # 4. Save Integrity MAC Record
    integrity_record = IntegrityRecord(
        id=uuid.uuid4(),
        asset_id=result_asset_id,
        mac_value=mac_hex,
        algorithm="AES-256-GCM",
    )
    db.add(integrity_record)

    # 5. Save Protect Job
    job = ProtectJob(
        id=uuid.uuid4(),
        owner_id=user.id,
        file_asset_id=file_asset.id,
        image_asset_id=carrier_asset.id,
        result_asset_id=result_asset_id,
        mode=payload.mode,
        status="completed",
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    return ProtectResponse(
        job_id=job.id,
        status=job.status,
        result_asset_id=result_asset_id,
        mac_value=mac_hex,
        carrier_type=requested_type,
        created_at=job.created_at,
    )


@router.post(
    "/recover",
    response_model=RecoverResponse,
    summary="Recover and decrypt secret file from protected image or video",
)
def recover_file(
    payload: RecoverRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    user = current_user or get_or_create_demo_user(db)

    protected_asset = db.query(Asset).filter(
        Asset.id == payload.protected_asset_id,
        Asset.owner_id == user.id
    ).first()

    if not protected_asset:
        raise HTTPException(status_code=404, detail="Protected asset not found")

    if not protected_asset.storage_ref or not os.path.exists(protected_asset.storage_ref):
        detail = (
            "Protected asset file was processed client-side and is not on backend storage"
            if protected_asset.storage_ref == "client_vault"
            else "Protected asset file missing on disk"
        )
        raise HTTPException(status_code=400, detail=detail)

    with open(protected_asset.storage_ref, "rb") as f:
        carrier_bytes = f.read()

    is_video = (
        (protected_asset.mime_type and protected_asset.mime_type.startswith("video/"))
        or (protected_asset.original_filename and protected_asset.original_filename.lower().endswith(
            (".mp4", ".webm", ".mov", ".mkv", ".avi", ".m4v")
        ))
    )

    try:
        if is_video:
            package, salt = extract_from_carrier_video(carrier_bytes)
        else:
            package, salt = extract_from_carrier_image(carrier_bytes)

        recovered_data, original_filename = decrypt_payload(package, salt, payload.passphrase)
    except Exception as exc:
        # Create failed recover job in database
        failed_job = RecoverJob(
            id=uuid.uuid4(),
            owner_id=user.id,
            protected_asset_id=protected_asset.id,
            result_asset_id=None,
            requires_key_verification=False,
            status="failed",
            error_code="INTEGRITY_CHECK_OR_PASSPHRASE_FAILED",
        )
        db.add(failed_job)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Recovery failed: {str(exc)}",
        )

    # Save recovered asset
    recovered_id = uuid.uuid4()
    ext = os.path.splitext(original_filename)[1]
    saved_filename = f"recovered_{recovered_id}{ext}"
    storage_path = os.path.join(UPLOAD_DIR, saved_filename)

    with open(storage_path, "wb") as f:
        f.write(recovered_data)

    recovered_asset = Asset(
        id=recovered_id,
        owner_id=user.id,
        kind="recovered",
        original_filename=original_filename,
        mime_type="application/octet-stream",
        size_bytes=len(recovered_data),
        storage_ref=storage_path,
    )
    db.add(recovered_asset)

    # Save completed recover job
    job = RecoverJob(
        id=uuid.uuid4(),
        owner_id=user.id,
        protected_asset_id=protected_asset.id,
        result_asset_id=recovered_id,
        requires_key_verification=False,
        status="completed",
        error_code=None,
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    return RecoverResponse(
        job_id=job.id,
        status=job.status,
        result_asset_id=recovered_id,
        original_filename=original_filename,
        created_at=job.created_at,
    )


@router.get(
    "/carrier/inspect/{asset_id}",
    summary="Inspect carrier metadata and payload status",
)
def inspect_carrier_asset(
    asset_id: uuid.UUID,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    user = current_user or get_or_create_demo_user(db)
    asset = db.query(Asset).filter(
        Asset.id == asset_id,
        Asset.owner_id == user.id,
    ).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    if not asset.storage_ref or asset.storage_ref == "client_vault" or not os.path.exists(asset.storage_ref):
        raise HTTPException(status_code=404, detail="Asset file missing or stored client-side")

    with open(asset.storage_ref, "rb") as f:
        data = f.read()

    return inspect_video_carrier(data, filename=asset.original_filename or "")


def parse_size_bytes(val: Any) -> int:
    if not val:
        return 0
    if isinstance(val, (int, float)):
        return int(val)
    val_str = str(val).strip().upper()
    try:
        if val_str.endswith("MB"):
            return int(float(val_str[:-2].strip()) * 1024 * 1024)
        if val_str.endswith("KB"):
            return int(float(val_str[:-2].strip()) * 1024)
        if val_str.endswith("B"):
            return int(float(val_str[:-1].strip()))
        return int(float(val_str))
    except Exception:
        return 0


def get_carrier_label(asset: Optional[Asset], default_fallback: str = "Carrier Image") -> str:
    if not asset:
        return default_fallback
    if asset.original_filename:
        return asset.original_filename
    if asset.mime_type and asset.mime_type.startswith("video/"):
        return "Carrier Video"
    return default_fallback


def get_or_create_demo_user(db: Session) -> User:
    demo_email = "demo@nestcipher.internal"
    user = db.query(User).filter(User.email == demo_email).first()
    if not user:
        user = User(
            id=uuid.uuid4(),
            email=demo_email,
            name="Demo Workspace User",
            password_hash="$2b$12$ApknD.b9fpcQY2E5Ojc5Kut6CbGc0WInuaM29Jo.vrMn1FSHMZJA2",
            status="active",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


@router.get(
    "/activity",
    response_model=ActivityResponse,
    summary="Get user activity log of protect and recover jobs",
)
def get_activity_log(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    if not current_user:
        user_target = db.query(User).filter(User.email == "demo@nestcipher.internal").first()
        if not user_target:
            return ActivityResponse(protect_jobs=[], recover_jobs=[])
        owner_id = user_target.id
    else:
        owner_id = current_user.id

    protect_jobs = db.query(ProtectJob).filter(
        ProtectJob.owner_id == owner_id
    ).order_by(ProtectJob.created_at.desc()).limit(50).all()

    recover_jobs = db.query(RecoverJob).filter(
        RecoverJob.owner_id == owner_id
    ).order_by(RecoverJob.created_at.desc()).limit(50).all()

    p_summaries = []
    for pj in protect_jobs:
        f_asset = db.query(Asset).filter(Asset.id == pj.file_asset_id).first()
        img_asset = db.query(Asset).filter(Asset.id == pj.image_asset_id).first()
        p_summaries.append(
            ProtectJobSummary(
                id=pj.id,
                file_asset_id=pj.file_asset_id,
                image_asset_id=pj.image_asset_id,
                result_asset_id=pj.result_asset_id,
                mode=pj.mode,
                status=pj.status,
                created_at=pj.created_at,
                file_name=f_asset.original_filename if f_asset and f_asset.original_filename else f"Protected File #{str(pj.id)[:8]}",
                carrier_image=get_carrier_label(img_asset, "Carrier Image"),
            )
        )

    r_summaries = []
    for rj in recover_jobs:
        p_asset = db.query(Asset).filter(Asset.id == rj.protected_asset_id).first()
        res_asset = db.query(Asset).filter(Asset.id == rj.result_asset_id).first() if rj.result_asset_id else None
        r_summaries.append(
            RecoverJobSummary(
                id=rj.id,
                protected_asset_id=rj.protected_asset_id,
                result_asset_id=rj.result_asset_id,
                requires_key_verification=rj.requires_key_verification,
                status=rj.status,
                error_code=rj.error_code,
                created_at=rj.created_at,
                file_name=res_asset.original_filename if res_asset and res_asset.original_filename else (p_asset.original_filename if p_asset and p_asset.original_filename else f"Recovered File #{str(rj.id)[:8]}"),
                carrier_image=get_carrier_label(p_asset, "Carrier Image"),
            )
        )

    return ActivityResponse(
        protect_jobs=p_summaries,
        recover_jobs=r_summaries,
    )


@router.get(
    "/stats",
    summary="Get user vault statistics directly from database",
)
def get_vault_stats(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    if not current_user:
        user_target = db.query(User).filter(User.email == "demo@nestcipher.internal").first()
        if not user_target:
            return {
                "protected_count": 0,
                "recovery_count": 0,
                "shared_count": 0,
                "total_assets": 0,
                "status": "Active Workspace",
            }
        owner_id = user_target.id
    else:
        owner_id = current_user.id

    protected_count = db.query(ProtectJob).filter(
        ProtectJob.owner_id == owner_id,
        ProtectJob.status == "completed"
    ).count()

    recovery_count = db.query(RecoverJob).filter(
        RecoverJob.owner_id == owner_id,
        RecoverJob.status == "completed"
    ).count()

    total_assets = db.query(Asset).filter(
        Asset.owner_id == owner_id
    ).count()

    return {
        "protected_count": protected_count,
        "recovery_count": recovery_count,
        "shared_count": 0,
        "total_assets": total_assets,
        "status": "Active Workspace",
    }


@router.get(
    "/records",
    summary="Get activity records list for frontend dashboard",
)
def get_vault_records(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    if not current_user:
        user_target = db.query(User).filter(User.email == "demo@nestcipher.internal").first()
        if not user_target:
            return []
        owner_id = user_target.id
    else:
        owner_id = current_user.id

    protect_jobs = db.query(ProtectJob).filter(
        ProtectJob.owner_id == owner_id
    ).order_by(ProtectJob.created_at.desc()).all()

    recover_jobs = db.query(RecoverJob).filter(
        RecoverJob.owner_id == owner_id
    ).order_by(RecoverJob.created_at.desc()).all()

    records = []
    for pj in protect_jobs:
        f_asset = db.query(Asset).filter(Asset.id == pj.file_asset_id).first()
        img_asset = db.query(Asset).filter(Asset.id == pj.image_asset_id).first()
        records.append({
            "__backendId": str(pj.id),
            "file_name": f_asset.original_filename if f_asset and f_asset.original_filename else f"Protected File #{str(pj.id)[:8]}",
            "file_size": "Encrypted",
            "carrier_image": get_carrier_label(img_asset, "Carrier Image"),
            "protection_date": pj.created_at.isoformat() if pj.created_at else "",
            "status": "Protected & Verified" if pj.status == "completed" else pj.status,
            "security_key_used": pj.mode == "advanced",
            "action_type": "protect",
            "protection_mode": pj.mode,
        })
    for rj in recover_jobs:
        p_asset = db.query(Asset).filter(Asset.id == rj.protected_asset_id).first()
        res_asset = db.query(Asset).filter(Asset.id == rj.result_asset_id).first() if rj.result_asset_id else None
        records.append({
            "__backendId": str(rj.id),
            "file_name": res_asset.original_filename if res_asset and res_asset.original_filename else (p_asset.original_filename if p_asset and p_asset.original_filename else f"Recovered File #{str(rj.id)[:8]}"),
            "file_size": "Decrypted",
            "carrier_image": get_carrier_label(p_asset, "Carrier Image"),
            "protection_date": rj.created_at.isoformat() if rj.created_at else "",
            "status": "Recovered Successfully" if rj.status == "completed" else "Failed",
            "security_key_used": rj.requires_key_verification,
            "action_type": "recover",
        })

    records.sort(key=lambda r: r["protection_date"], reverse=True)
    return records


@router.post(
    "/records",
    summary="Record client-side protect or recover activity",
)
def post_vault_record(
    payload: dict,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    if not current_user:
        current_user = get_or_create_demo_user(db)

    action_type = payload.get("action_type", "protect")
    carrier_type = (payload.get("carrier_type") or "image").lower()

    if action_type == "protect":
        file_name = payload.get("file_name") or "secret_payload"
        default_carrier = "carrier.png" if carrier_type == "image" else "carrier.mp4"
        carrier_name = payload.get("carrier_image") or default_carrier
        file_size_val = parse_size_bytes(payload.get("file_size"))

        # Enforce carrier segregation
        is_video_name = any(carrier_name.lower().endswith(ext) for ext in [".mp4", ".webm", ".mov", ".mkv", ".avi"])
        if carrier_type == "image" and is_video_name:
            carrier_name = "carrier.png"
        elif carrier_type == "video" and not is_video_name:
            carrier_name = "carrier.mp4"

        carrier_kind = "file" if carrier_type == "video" else "image"
        carrier_mime = "video/mp4" if carrier_type == "video" else "image/png"
        res_ext = "mp4" if carrier_type == "video" else "png"

        file_asset = Asset(
            id=uuid.uuid4(),
            owner_id=current_user.id,
            kind="file",
            original_filename=file_name,
            mime_type="application/octet-stream",
            size_bytes=file_size_val,
            storage_ref="client_vault",
        )
        db.add(file_asset)

        image_asset = Asset(
            id=uuid.uuid4(),
            owner_id=current_user.id,
            kind=carrier_kind,
            original_filename=carrier_name,
            mime_type=carrier_mime,
            size_bytes=0,
            storage_ref="client_vault",
        )
        db.add(image_asset)

        result_asset = Asset(
            id=uuid.uuid4(),
            owner_id=current_user.id,
            kind="protected",
            original_filename=f"protected_{file_name}.{res_ext}",
            mime_type=carrier_mime,
            size_bytes=0,
            storage_ref="client_vault",
        )
        db.add(result_asset)

        mode = payload.get("protection_mode", "basic")
        if mode not in ("basic", "advanced"):
            mode = "basic"

        job = ProtectJob(
            id=uuid.uuid4(),
            owner_id=current_user.id,
            file_asset_id=file_asset.id,
            image_asset_id=image_asset.id,
            result_asset_id=result_asset.id,
            mode=mode,
            status="completed",
        )
        db.add(job)
        db.commit()
        db.refresh(job)

        return {
            "status": "recorded",
            "job_id": str(job.id),
            "action_type": "protect",
        }

    elif action_type == "recover":
        file_name = payload.get("file_name") or "recovered_file"
        default_carrier = "carrier.png" if carrier_type == "image" else "carrier.mp4"
        carrier_name = payload.get("carrier_image") or default_carrier
        status_raw = (payload.get("status") or "").lower()
        result_raw = (payload.get("result") or "").lower()
        is_failed = "fail" in status_raw or "error" in status_raw or "fail" in result_raw
        status_str = "failed" if is_failed else "completed"

        carrier_kind = "file" if carrier_type == "video" else "image"
        carrier_mime = "video/mp4" if carrier_type == "video" else "image/png"

        protected_asset = Asset(
            id=uuid.uuid4(),
            owner_id=current_user.id,
            kind="protected",
            original_filename=carrier_name,
            mime_type=carrier_mime,
            size_bytes=0,
            storage_ref="client_vault",
        )
        db.add(protected_asset)

        result_asset = None
        if not is_failed:
            result_asset = Asset(
                id=uuid.uuid4(),
                owner_id=current_user.id,
                kind="recovered",
                original_filename=file_name,
                mime_type="application/octet-stream",
                size_bytes=parse_size_bytes(payload.get("file_size")),
                storage_ref="client_vault",
            )
            db.add(result_asset)

        job = RecoverJob(
            id=uuid.uuid4(),
            owner_id=current_user.id,
            protected_asset_id=protected_asset.id,
            result_asset_id=result_asset.id if result_asset else None,
            requires_key_verification=bool(payload.get("security_key_used", False)),
            status=status_str,
            error_code="RECOVERY_FAILED" if is_failed else None,
        )
        db.add(job)
        db.commit()
        db.refresh(job)

        return {
            "status": "recorded",
            "job_id": str(job.id),
            "action_type": "recover",
        }

    return {"status": "ignored", "action_type": action_type}


