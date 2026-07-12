import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from ..core.config import settings


def _validate_and_get_ext(file: UploadFile, allowed: set[str]) -> str:
    ext = Path(file.filename or "").suffix.lower()
    if ext not in allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Fayl turi ruxsat etilmagan. Ruxsat etilgan: {', '.join(sorted(allowed))}",
        )
    return ext


def save_upload(file: UploadFile, category: str) -> str:
    """category: 'gallery' | 'music' | 'video'. Returns a relative URL under /uploads/."""
    allowed_map = {
        "gallery": settings.ALLOWED_IMAGE_EXT,
        "music": settings.ALLOWED_AUDIO_EXT,
        "video": settings.ALLOWED_VIDEO_EXT,
    }
    allowed = allowed_map.get(category)
    if allowed is None:
        raise HTTPException(status_code=400, detail="Noto'g'ri kategoriya")

    ext = _validate_and_get_ext(file, allowed)

    dest_dir = settings.UPLOAD_DIR / category
    dest_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{ext}"
    dest_path = dest_dir / filename

    contents = file.file.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=400, detail=f"Fayl {settings.MAX_UPLOAD_MB}MB dan katta bo'lmasligi kerak"
        )

    with open(dest_path, "wb") as f:
        f.write(contents)

    return f"/uploads/{category}/{filename}"
