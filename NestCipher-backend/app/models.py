import uuid
from sqlalchemy import (
    Column,
    String,
    BigInteger,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
    CheckConstraint,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(100), nullable=False)
    status = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=text("CURRENT_TIMESTAMP"))

    assets = relationship("Asset", back_populates="owner", cascade="all, delete-orphan")
    protect_jobs = relationship("ProtectJob", back_populates="owner", cascade="all, delete-orphan")
    recover_jobs = relationship("RecoverJob", back_populates="owner", cascade="all, delete-orphan")
    security_keys = relationship("SecurityKey", back_populates="owner", cascade="all, delete-orphan")
    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")


class Asset(Base):
    __tablename__ = "assets"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    kind = Column(String(20), nullable=False)
    original_filename = Column(String(255), nullable=True)
    mime_type = Column(String(120), nullable=True)
    size_bytes = Column(BigInteger, nullable=False)
    storage_ref = Column(Text, nullable=False)
    uploaded_at = Column(DateTime(timezone=True), nullable=False, server_default=text("CURRENT_TIMESTAMP"))

    owner = relationship("User", back_populates="assets")
    integrity_records = relationship("IntegrityRecord", back_populates="asset", cascade="all, delete-orphan")

    __table_args__ = (
        CheckConstraint("kind IN ('file', 'image', 'protected', 'recovered')", name="assets_kind_check"),
        CheckConstraint("size_bytes >= 0", name="assets_size_bytes_check"),
    )


class IntegrityRecord(Base):
    __tablename__ = "integrity_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    mac_value = Column(Text, nullable=False)
    algorithm = Column(String(40), nullable=False, default="AES-256-GCM")
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=text("CURRENT_TIMESTAMP"))

    asset = relationship("Asset", back_populates="integrity_records")


class ProtectJob(Base):
    __tablename__ = "protect_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.id", ondelete="RESTRICT"), nullable=False)
    image_asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.id", ondelete="RESTRICT"), nullable=False)
    result_asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.id", ondelete="SET NULL"), nullable=True)
    mode = Column(String(20), nullable=False)
    status = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=text("CURRENT_TIMESTAMP"))

    owner = relationship("User", back_populates="protect_jobs")

    __table_args__ = (
        CheckConstraint("mode IN ('basic', 'advanced')", name="protect_jobs_mode_check"),
        CheckConstraint("status IN ('processing', 'completed', 'failed')", name="protect_jobs_status_check"),
    )


class RecoverJob(Base):
    __tablename__ = "recover_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    protected_asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.id", ondelete="RESTRICT"), nullable=False)
    result_asset_id = Column(UUID(as_uuid=True), ForeignKey("assets.id", ondelete="SET NULL"), nullable=True)
    requires_key_verification = Column(Boolean, nullable=False, default=False)
    status = Column(String(20), nullable=False)
    error_code = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=text("CURRENT_TIMESTAMP"))

    owner = relationship("User", back_populates="recover_jobs")

    __table_args__ = (
        CheckConstraint("status IN ('processing', 'completed', 'failed')", name="recover_jobs_status_check"),
    )


class SecurityKey(Base):
    __tablename__ = "security_keys"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    credential_id = Column(Text, unique=True, nullable=False)
    public_key_spki = Column(Text, nullable=False)

    owner = relationship("User", back_populates="security_keys")


class Session(Base):
    __tablename__ = "sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token_hash = Column(String(255), unique=True, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=text("CURRENT_TIMESTAMP"))
    expires_at = Column(DateTime(timezone=True), nullable=False)

    user = relationship("User", back_populates="sessions")

    __table_args__ = (
        CheckConstraint("expires_at > created_at", name="sessions_check"),
    )
