import os
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

BASE_DIR = Path(__file__).resolve().parent.parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"

class Settings:
    PROJECT_NAME: str = "Luxury Wedding Invitation API"
    SECRET_KEY: str = os.environ.get("WEDDING_SECRET_KEY", "change-this-secret-key-in-production-please")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 12  # 12 hours
    DATABASE_URL: str = os.environ.get("WEDDING_DATABASE_URL", f"sqlite:///{BASE_DIR / 'wedding.db'}")
    ADMIN_DEFAULT_USERNAME: str = os.environ.get("WEDDING_ADMIN_USER", "admin")
    ADMIN_DEFAULT_PASSWORD: str = os.environ.get("WEDDING_ADMIN_PASSWORD", "ChangeMe123!")
    UPLOAD_DIR: Path = UPLOAD_DIR
    MAX_UPLOAD_MB: int = 25
    ALLOWED_IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}
    ALLOWED_AUDIO_EXT = {".mp3", ".wav", ".ogg", ".m4a"}
    ALLOWED_VIDEO_EXT = {".mp4", ".webm", ".mov"}
    CORS_ORIGINS = ["*"]

settings = Settings()
