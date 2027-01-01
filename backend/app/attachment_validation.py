import io
import zipfile
from dataclasses import dataclass


@dataclass(frozen=True)
class ValidatedAttachment:
    extension: str
    mime_type: str


_EXTENSION_TYPES = {
    ".pdf": "pdf",
    ".txt": "txt",
    ".docx": "docx",
    ".png": "png",
    ".jpg": "jpg",
    ".jpeg": "jpg",
    ".webp": "webp",
}
_MIME_TYPES = {
    "pdf": "application/pdf",
    "txt": "text/plain",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "png": "image/png",
    "jpg": "image/jpeg",
    "webp": "image/webp",
}


def _docx_content(content: bytes) -> bool:
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as archive:
            names = set(archive.namelist())
            return "[Content_Types].xml" in names and "word/document.xml" in names
    except (zipfile.BadZipFile, OSError, ValueError):
        return False


def _text_content(content: bytes) -> bool:
    encodings = ["utf-8-sig"]
    if content.startswith((b"\xff\xfe", b"\xfe\xff")):
        encodings.insert(0, "utf-16")
    encodings.append("latin-1")
    for encoding in encodings:
        try:
            text = content.decode(encoding)
        except UnicodeDecodeError:
            continue
        if all(character in "\t\n\r" or ord(character) >= 32 for character in text):
            return True
    return False


def validate_attachment(filename: str, content: bytes) -> ValidatedAttachment:
    normalized_name = safe_original_filename(filename)
    if not normalized_name or len(normalized_name) > 255:
        raise ValueError("Provide a valid filename between 1 and 255 characters")

    extension = "." + normalized_name.rsplit(".", 1)[-1].lower() if "." in normalized_name else ""
    expected_type = _EXTENSION_TYPES.get(extension)
    if expected_type is None:
        raise ValueError("Unsupported file type. Use PDF, TXT, DOCX, PNG, JPG, JPEG, or WEBP")
    if not content:
        raise ValueError("The selected file is empty")

    actual_type = None
    if content.startswith(b"%PDF-"):
        actual_type = "pdf"
    elif content.startswith(b"\x89PNG\r\n\x1a\n"):
        actual_type = "png"
    elif content.startswith(b"\xff\xd8\xff"):
        actual_type = "jpg"
    elif len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        actual_type = "webp"
    elif content.startswith(b"PK") and _docx_content(content):
        actual_type = "docx"
    elif expected_type == "txt" and _text_content(content):
        actual_type = "txt"

    if actual_type != expected_type:
        raise ValueError("The file content does not match its extension or is malformed")

    return ValidatedAttachment(extension=extension, mime_type=_MIME_TYPES[actual_type])


def safe_original_filename(filename: str) -> str:
    normalized_name = filename.replace("\\", "/").rsplit("/", 1)[-1].strip()
    return "".join(
        character for character in normalized_name if character >= " " and character != "\x7f"
    )
