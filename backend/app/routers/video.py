from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..schemas import VideoItemOut, VideoItemUpdate
from ..repositories.repositories import video_repo

router = APIRouter(prefix="/api/video", tags=["video"])


def _get_or_create(db: Session) -> models.VideoItem:
    obj = db.query(models.VideoItem).first()
    if not obj:
        obj = models.VideoItem()
        db.add(obj)
        db.commit()
        db.refresh(obj)
    return obj


@router.get("", response_model=VideoItemOut)
def read_video(db: Session = Depends(get_db)):
    return _get_or_create(db)


@router.put("", response_model=VideoItemOut)
def update_video(
    payload: VideoItemUpdate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = _get_or_create(db)
    return video_repo.update(db, obj, payload.model_dump(exclude_unset=True))
