from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models
from ..core.deps import get_current_admin
from ..database import get_db
from ..schemas import SiteContentOut, SiteContentUpdate
from ..services import content_service

router = APIRouter(prefix="/api/content", tags=["content"])


@router.get("", response_model=SiteContentOut)
def read_content(db: Session = Depends(get_db)):
    return content_service.get_content(db)


@router.put("", response_model=SiteContentOut)
def update_content(
    payload: SiteContentUpdate,
    db: Session = Depends(get_db),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    return content_service.update_content(db, payload.model_dump(exclude_unset=True))
