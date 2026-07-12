from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..models import GuestbookEntry
from ..schemas import GuestbookCreate, GuestbookOut
from ..repositories.repositories import guestbook_repo

router = APIRouter(prefix="/api/guestbook", tags=["guestbook"])


@router.get("", response_model=list[GuestbookOut])
def list_entries(db: Session = Depends(get_db)):
    return guestbook_repo.list(db, order_by=GuestbookEntry.created_at.desc())


@router.post("", response_model=GuestbookOut)
def create_entry(payload: GuestbookCreate, db: Session = Depends(get_db)):
    return guestbook_repo.create(db, payload.model_dump())


@router.delete("/{entry_id}")
def delete_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = guestbook_repo.get(db, entry_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Topilmadi")
    guestbook_repo.delete(db, obj)
    return {"ok": True}
