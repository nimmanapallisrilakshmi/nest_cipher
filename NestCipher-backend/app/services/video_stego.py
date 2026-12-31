"""
NestCipher Video Steganography Service
Handles embedding and extracting encrypted payloads into/from video carriers (MP4, WebM, MOV, MKV, AVI).
Complies with ISOBMFF standards for MP4/MOV and container specifications for WebM/MKV.
"""

import os
import struct
from typing import Tuple, Dict, Any, Optional

MAGIC_MARKER = b"NESTCIPHER_SECURE_PAYLOAD_V1"
SALT_SIZE = 16
NONCE_SIZE = 12

# Common video signatures
MP4_FTYP = b"ftyp"
EBML_MAGIC = b"\x1a\x45\xdf\xa3"
RIFF_MAGIC = b"RIFF"
AVI_MAGIC = b"AVI "


def detect_video_format(data: bytes, filename: str = "") -> str:
    """
    Detects the container format of the given video bytes.
    Returns: 'mp4', 'webm', 'mkv', 'avi', 'mov', or 'generic_video'
    Raises: ValueError if the data is identified as an image or non-video.
    """
    if len(data) < 12:
        raise ValueError("Data too short to be a valid video carrier.")

    # Reject standard image signatures
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("Provided carrier is a PNG image, not a video.")
    if data.startswith(b"\xff\xd8\xff"):
        raise ValueError("Provided carrier is a JPEG image, not a video.")
    if data.startswith(b"GIF87a") or data.startswith(b"GIF89a"):
        raise ValueError("Provided carrier is a GIF image, not a video.")
    if data.startswith(b"BM"):
        raise ValueError("Provided carrier is a BMP image, not a video.")
    if data.startswith(b"RIFF") and len(data) >= 12 and data[8:12] == b"WEBP":
        raise ValueError("Provided carrier is a WEBP image, not a video.")

    fname = filename.lower()

    # Check MP4 / QuickTime MOV (ISOBMFF)
    # Box size (4 bytes) + box type 'ftyp' (4 bytes)
    if len(data) >= 8 and (data[4:8] == MP4_FTYP or b"ftyp" in data[:64]):
        if fname.endswith(".mov"):
            return "mov"
        return "mp4"

    # Check WebM / Matroska MKV (EBML header)
    if data.startswith(EBML_MAGIC):
        if fname.endswith(".webm") or b"webm" in data[:128]:
            return "webm"
        return "mkv"

    # Check AVI (RIFF ... AVI )
    if data.startswith(RIFF_MAGIC) and len(data) >= 12 and data[8:12] == AVI_MAGIC:
        return "avi"

    # Extension-based fallback if headers are generic or fragmented
    if fname.endswith((".mp4", ".m4v")):
        return "mp4"
    if fname.endswith(".webm"):
        return "webm"
    if fname.endswith(".mov"):
        return "mov"
    if fname.endswith(".mkv"):
        return "mkv"
    if fname.endswith(".avi"):
        return "avi"

    return "generic_video"


def calculate_video_capacity(video_bytes: bytes) -> int:
    """
    Returns estimated maximum safe embedding capacity in bytes.
    Video carriers have substantial capacity (typically 20MB - 200MB+).
    """
    size = len(video_bytes)
    # Up to 50% of the video size, minimum 25MB, maximum 250MB
    cap = max(25 * 1024 * 1024, int(size * 0.5))
    return min(cap, 250 * 1024 * 1024)


def embed_in_carrier_video(
    video_bytes: bytes,
    package: bytes,
    salt: bytes,
    filename: str = "",
) -> bytes:
    """
    Embeds an encrypted package and salt into a video carrier.
    Ensures video container compatibility and leaves playback unaffected.

    Parameters:
        video_bytes: Original video carrier bytes
        package: Encrypted AES-256-GCM package (nonce + ciphertext + MAC)
        salt: 16-byte derivation salt
        filename: Optional filename for container format hints

    Returns:
        Modified video bytes containing the embedded payload.
    """
    if not video_bytes or len(video_bytes) < 16:
        raise ValueError("Video carrier data is empty or too short.")

    if len(salt) != SALT_SIZE:
        raise ValueError(f"Salt must be exactly {SALT_SIZE} bytes.")

    format_type = detect_video_format(video_bytes, filename)

    # Construct the NestCipher payload block:
    # MAGIC_MARKER + package_length (uint32_be) + salt (16 bytes) + package
    pack_len_bytes = struct.pack(">I", len(package))
    payload_block = MAGIC_MARKER + pack_len_bytes + salt + package

    if format_type in ("mp4", "mov"):
        # For MP4 / MOV (ISOBMFF), format a standard compliant 'free' box.
        # Box header: 4 bytes total size (big-endian uint32) + 4 bytes 'free'
        box_size = 8 + len(payload_block)
        if box_size <= 0xFFFFFFFF:
            free_box = struct.pack(">I", box_size) + b"free" + payload_block
        else:
            # Extended 64-bit box size if payload exceeds 4GB
            free_box = struct.pack(">I", 1) + b"free" + struct.pack(">Q", 16 + len(payload_block)) + payload_block

        return video_bytes + free_box

    elif format_type in ("webm", "mkv"):
        # For WebM / MKV, append container stream trailer containing payload block
        return video_bytes + payload_block

    else:
        # Generic container trailer embedding
        return video_bytes + payload_block


def extract_from_carrier_video(carrier_bytes: bytes) -> Tuple[bytes, bytes]:
    """
    Finds, verifies, and extracts the encrypted package and salt from a video carrier.

    Parameters:
        carrier_bytes: The video carrier bytes containing hidden data.

    Returns:
        (package, salt)

    Raises:
        ValueError if no NestCipher payload is detected or if data is corrupted.
    """
    if not carrier_bytes:
        raise ValueError("Video carrier data is empty.")

    pos = carrier_bytes.rfind(MAGIC_MARKER)
    if pos == -1:
        raise ValueError("No NestCipher payload detected in this video carrier.")

    offset = pos + len(MAGIC_MARKER)
    if len(carrier_bytes) < offset + 4 + SALT_SIZE:
        raise ValueError("Corrupted NestCipher video payload header.")

    pack_len = struct.unpack(">I", carrier_bytes[offset : offset + 4])[0]
    salt_start = offset + 4
    salt = carrier_bytes[salt_start : salt_start + SALT_SIZE]
    package_start = salt_start + SALT_SIZE
    package = carrier_bytes[package_start : package_start + pack_len]

    if len(package) != pack_len:
        raise ValueError(
            f"Truncated or corrupted NestCipher video payload. Expected {pack_len} bytes, found {len(package)}."
        )

    return package, salt


def inspect_video_carrier(carrier_bytes: bytes, filename: str = "") -> Dict[str, Any]:
    """
    Inspects a video carrier and returns diagnostic metadata.
    """
    try:
        container_format = detect_video_format(carrier_bytes, filename)
    except ValueError as err:
        return {
            "is_video": False,
            "error": str(err),
            "size_bytes": len(carrier_bytes) if carrier_bytes else 0,
        }

    has_payload = MAGIC_MARKER in carrier_bytes
    payload_size = 0
    if has_payload:
        try:
            pos = carrier_bytes.rfind(MAGIC_MARKER)
            offset = pos + len(MAGIC_MARKER)
            payload_size = struct.unpack(">I", carrier_bytes[offset : offset + 4])[0]
        except Exception:
            payload_size = -1

    return {
        "is_video": True,
        "container_format": container_format,
        "size_bytes": len(carrier_bytes),
        "has_payload": has_payload,
        "payload_size_bytes": payload_size,
        "max_capacity_bytes": calculate_video_capacity(carrier_bytes),
    }

