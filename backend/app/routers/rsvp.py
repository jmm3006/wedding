from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..models import RSVPEntry
from ..schemas import RSVPCreate, RSVPOut
from ..repositories.repositories import rsvp_repo

router = APIRouter(prefix="/api/rsvp", tags=["rsvp"])


@router.post("", response_model=RSVPOut)
def submit_rsvp(payload: RSVPCreate, db: Session = Depends(get_db)):
    return rsvp_repo.create(db, payload.model_dump())


@router.get("", response_model=list[RSVPOut])
def list_rsvp(
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    return rsvp_repo.list(db, order_by=RSVPEntry.created_at.desc())


@router.delete("/{entry_id}")
def delete_rsvp(
    entry_id: int,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = rsvp_repo.get(db, entry_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Topilmadi")
    rsvp_repo.delete(db, obj)
    return {"ok": True}
