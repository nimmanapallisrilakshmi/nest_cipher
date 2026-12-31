import os
import json
import struct
from io import BytesIO
from PIL import Image
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

MAGIC_MARKER = b"NESTCIPHER_SECURE_PAYLOAD_V1"
SALT_SIZE = 16
NONCE_SIZE = 12


def derive_key(passphrase: str, salt: bytes) -> bytes:
    """Derive a 256-bit AES key from passphrase using PBKDF2."""
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100000,
    )
    return kdf.derive(passphrase.encode("utf-8"))


def encrypt_payload(data: bytes, filename: str, passphrase: str) -> tuple[bytes, str, bytes]:
    """
    Encrypts filename and data using AES-256-GCM.
    Returns:
        (ciphertext_with_nonce, mac_hex, salt)
    """
    salt = os.urandom(SALT_SIZE)
    key = derive_key(passphrase, salt)
    nonce = os.urandom(NONCE_SIZE)

    metadata = json.dumps({"filename": filename}).encode("utf-8")
    meta_len = struct.pack(">I", len(metadata))
    plaintext = meta_len + metadata + data

    aesgcm = AESGCM(key)
    # aesgcm.encrypt appends 16-byte tag to the ciphertext
    encrypted = aesgcm.encrypt(nonce, plaintext, None)

    # In AES-GCM, the last 16 bytes of encrypted output is the authentication tag (MAC)
    mac_tag = encrypted[-16:]
    mac_hex = mac_tag.hex()

    package = nonce + encrypted
    return package, mac_hex, salt


def decrypt_payload(package: bytes, salt: bytes, passphrase: str) -> tuple[bytes, str]:
    """
    Decrypts payload and verifies MAC tag.
    Returns:
        (original_file_bytes, original_filename)
    """
    if len(package) < NONCE_SIZE + 16:
        raise ValueError("Payload package is too small or corrupted")

    nonce = package[:NONCE_SIZE]
    ciphertext = package[NONCE_SIZE:]

    key = derive_key(passphrase, salt)
    aesgcm = AESGCM(key)

    try:
        decrypted = aesgcm.decrypt(nonce, ciphertext, None)
    except Exception as exc:
        raise ValueError("Authentication tag check failed. Incorrect passphrase or corrupted data.") from exc

    meta_len = struct.unpack(">I", decrypted[:4])[0]
    metadata_bytes = decrypted[4 : 4 + meta_len]
    metadata = json.loads(metadata_bytes.decode("utf-8"))
    filename = metadata.get("filename", "recovered_file")
    original_data = decrypted[4 + meta_len :]

    return original_data, filename


def embed_in_carrier_image(image_bytes: bytes, package: bytes, salt: bytes) -> bytes:
    """
    Embeds the encrypted package and salt into an image.
    Preserves visual appearance and formats as a clean PNG.
    """
    img = Image.open(BytesIO(image_bytes))
    out_io = BytesIO()
    # Save standard PNG
    img.save(out_io, format="PNG")
    base_png = out_io.getvalue()

    # Append our signature payload block
    header = MAGIC_MARKER + struct.pack(">I", len(package)) + salt
    return base_png + header + package


def extract_from_carrier_image(carrier_bytes: bytes) -> tuple[bytes, bytes]:
    """
    Finds and extracts the encrypted package and salt from the carrier image.
    Returns:
        (package, salt)
    """
    pos = carrier_bytes.rfind(MAGIC_MARKER)
    if pos == -1:
        raise ValueError("No NestCipher payload detected in this image.")

    offset = pos + len(MAGIC_MARKER)
    pack_len = struct.unpack(">I", carrier_bytes[offset : offset + 4])[0]
    salt = carrier_bytes[offset + 4 : offset + 4 + SALT_SIZE]
    package = carrier_bytes[offset + 4 + SALT_SIZE : offset + 4 + SALT_SIZE + pack_len]

    if len(package) != pack_len:
        raise ValueError("Truncated or corrupted NestCipher payload.")

    return package, salt
