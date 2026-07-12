from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..models import ScheduleItem
from ..schemas import ScheduleItemCreate, ScheduleItemOut, ScheduleItemUpdate
from ..repositories.repositories import schedule_repo

router = APIRouter(prefix="/api/schedule", tags=["schedule"])


@router.get("", response_model=list[ScheduleItemOut])
def list_items(db: Session = Depends(get_db)):
    return schedule_repo.list(db, order_by=ScheduleItem.sort_order)


@router.post("", response_model=ScheduleItemOut)
def create_item(
    payload: ScheduleItemCreate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    return schedule_repo.create(db, payload.model_dump())


@router.put("/{item_id}", response_model=ScheduleItemOut)
def update_item(
    item_id: int,
    payload: ScheduleItemUpdate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = schedule_repo.get(db, item_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Topilmadi")
    return schedule_repo.update(db, obj, payload.model_dump(exclude_unset=True))


@router.delete("/{item_id}")
def delete_item(
    item_id: int,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = schedule_repo.get(db, item_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Topilmadi")
    schedule_repo.delete(db, obj)
    return {"ok": True}
