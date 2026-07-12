from sqlalchemy.orm import Session

from .. import models
from ..repositories.repositories import site_content_repo


def get_content(db: Session) -> models.SiteContent:
    content = db.query(models.SiteContent).first()
    if not content:
        content = models.SiteContent()
        db.add(content)
        db.commit()
        db.refresh(content)
    return content


def update_content(db: Session, data: dict) -> models.SiteContent:
    content = get_content(db)
    return site_content_repo.update(db, content, data)
