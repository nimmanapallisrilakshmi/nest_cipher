from uuid import UUID
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class AssetResponse(BaseModel):
    id: UUID
    owner_id: UUID
    kind: str
    original_filename: Optional[str] = None
    mime_type: Optional[str] = None
    size_bytes: int
    uploaded_at: datetime

    class Config:
        from_attributes = True


class ProtectRequest(BaseModel):
    file_asset_id: UUID = Field(..., description="The secret file to hide/protect")
    image_asset_id: Optional[UUID] = Field(None, description="The carrier image asset ID (backwards compatibility)")
    carrier_asset_id: Optional[UUID] = Field(None, description="The carrier asset ID (image or video)")
    carrier_type: Optional[str] = Field("image", description="Carrier type: image or video")
    passphrase: str = Field(..., min_length=4, description="Encryption passphrase")
    mode: str = Field("basic", pattern="^(basic|advanced)$", description="Mode: basic or advanced")

    def get_carrier_id(self) -> UUID:
        cid = self.carrier_asset_id or self.image_asset_id
        if not cid:
            raise ValueError("Either carrier_asset_id or image_asset_id must be provided")
        return cid


class ProtectResponse(BaseModel):
    job_id: UUID
    status: str
    result_asset_id: UUID
    mac_value: str
    carrier_type: Optional[str] = "image"
    created_at: datetime


class RecoverRequest(BaseModel):
    protected_asset_id: UUID = Field(..., description="The carrier image containing hidden data")
    passphrase: str = Field(..., min_length=1, description="Decryption passphrase")


class RecoverResponse(BaseModel):
    job_id: UUID
    status: str
    result_asset_id: Optional[UUID] = None
    original_filename: Optional[str] = None
    error_code: Optional[str] = None
    created_at: datetime


class ProtectJobSummary(BaseModel):
    id: UUID
    file_asset_id: UUID
    image_asset_id: UUID
    result_asset_id: Optional[UUID]
    mode: str
    status: str
    created_at: datetime
    file_name: Optional[str] = None
    file_size: Optional[str] = None
    carrier_image: Optional[str] = None

    class Config:
        from_attributes = True


class RecoverJobSummary(BaseModel):
    id: UUID
    protected_asset_id: UUID
    result_asset_id: Optional[UUID]
    requires_key_verification: Optional[bool] = False
    status: str
    error_code: Optional[str]
    created_at: datetime
    file_name: Optional[str] = None
    file_size: Optional[str] = None
    carrier_image: Optional[str] = None

    class Config:
        from_attributes = True


class ActivityResponse(BaseModel):
    protect_jobs: List[ProtectJobSummary]
    recover_jobs: List[RecoverJobSummary]
