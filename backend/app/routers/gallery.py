from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..models import GalleryImage
from ..schemas import GalleryImageCreate, GalleryImageOut, GalleryImageUpdate
from ..repositories.repositories import gallery_repo

router = APIRouter(prefix="/api/gallery", tags=["gallery"])


@router.get("", response_model=list[GalleryImageOut])
def list_images(db: Session = Depends(get_db)):
    return gallery_repo.list(db, order_by=GalleryImage.sort_order)


@router.post("", response_model=GalleryImageOut)
def create_image(
    payload: GalleryImageCreate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    return gallery_repo.create(db, payload.model_dump())


@router.put("/{image_id}", response_model=GalleryImageOut)
def update_image(
    image_id: int,
    payload: GalleryImageUpdate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = gallery_repo.get(db, image_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Rasm topilmadi")
    return gallery_repo.update(db, obj, payload.model_dump(exclude_unset=True))


@router.delete("/{image_id}")
def delete_image(
    image_id: int,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    obj = gallery_repo.get(db, image_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Rasm topilmadi")
    gallery_repo.delete(db, obj)
    return {"ok": True}
