from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..models import MusicTrack
from ..schemas import MusicTrackCreate, MusicTrackOut, MusicTrackUpdate
from ..repositories.repositories import music_repo

router = APIRouter(prefix="/api/music", tags=["music"])


@router.get("", response_model=list[MusicTrackOut])
def list_tracks(db: Session = Depends(get_db)):
    return music_repo.list(db, order_by=MusicTrack.sort_order)


@router.post("", response_model=MusicTrackOut)
def create_track(
    payload: MusicTrackCreate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    return music_repo.create(db, payload.model_dump())


@router.put("/{track_id}", response_model=MusicTrackOut)
def update_track(
    track_id: int,
    payload: MusicTrackUpdate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = music_repo.get(db, track_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Musiqa topilmadi")
    return music_repo.update(db, obj, payload.model_dump(exclude_unset=True))


@router.delete("/{track_id}")
def delete_track(
    track_id: int,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = music_repo.get(db, track_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Musiqa topilmadi")
    music_repo.delete(db, obj)
    return {"ok": True}
