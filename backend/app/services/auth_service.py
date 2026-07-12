from sqlalchemy.orm import Session

from .. import models
from ..core.config import settings
from ..core.security import create_access_token, hash_password, verify_password
from ..repositories.repositories import admin_user_repo


def bootstrap_admin(db: Session) -> None:
    """Create the default admin account on first run if none exists."""
    existing = db.query(models.AdminUser).first()
    if existing:
        return
    admin_user_repo.create(
        db,
        {
            "username": settings.ADMIN_DEFAULT_USERNAME,
            "hashed_password": hash_password(settings.ADMIN_DEFAULT_PASSWORD),
        },
    )


def authenticate(db: Session, username: str, password: str) -> str | None:
    user = db.query(models.AdminUser).filter(models.AdminUser.username == username).first()
    if not user or not verify_password(password, user.hashed_password):
        return None
    return create_access_token(subject=user.username)


def change_password(db: Session, user: models.AdminUser, current_password: str, new_password: str) -> bool:
    if not verify_password(current_password, user.hashed_password):
        return False
    user.hashed_password = hash_password(new_password)
    db.add(user)
    db.commit()
    return True
