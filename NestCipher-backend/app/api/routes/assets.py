import os
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Asset
from app.schemas.vault import AssetResponse
from app.api.deps import get_current_user

router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post(
    "/upload",
    response_model=AssetResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a file or carrier image asset",
)
async def upload_asset(
    file: UploadFile = File(...),
    kind: str = Form(..., description="file, image, protected, or recovered"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    valid_kinds = {"file", "image", "protected", "recovered", "video"}
    if kind not in valid_kinds:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid asset kind. Must be one of: {', '.join(valid_kinds)}",
        )

    storage_kind = "file" if kind == "video" else kind
    asset_id = uuid.uuid4()
    original_name = file.filename or "unnamed_asset"
    ext = os.path.splitext(original_name)[1]
    saved_filename = f"{asset_id}{ext}"
    storage_path = os.path.join(UPLOAD_DIR, saved_filename)

    content = await file.read()
    size_bytes = len(content)

    with open(storage_path, "wb") as f:
        f.write(content)

    asset = Asset(
        id=asset_id,
        owner_id=current_user.id,
        kind=storage_kind,
        original_filename=original_name,
        mime_type=file.content_type,
        size_bytes=size_bytes,
        storage_ref=storage_path,
    )

    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.get(
    "/",
    response_model=List[AssetResponse],
    summary="List all assets belonging to current user",
)
def list_assets(
    kind: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Asset).filter(Asset.owner_id == current_user.id)
    if kind:
        query = query.filter(Asset.kind == kind)
    return query.order_by(Asset.uploaded_at.desc()).all()


@router.get(
    "/{asset_id}/download",
    summary="Download an asset file",
)
def download_asset(
    asset_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    asset = db.query(Asset).filter(
        Asset.id == asset_id,
        Asset.owner_id == current_user.id
    ).first()

    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    if not os.path.exists(asset.storage_ref):
        raise HTTPException(status_code=404, detail="File on disk not found")

    return FileResponse(
        path=asset.storage_ref,
        filename=asset.original_filename or f"asset_{asset.id}",
        media_type=asset.mime_type or "application/octet-stream",
    )
