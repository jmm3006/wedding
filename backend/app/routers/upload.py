from fastapi import APIRouter, Depends, File, UploadFile

from .. import models
from ..core.deps import get_current_admin
from ..schemas import UploadResponse
from ..services.upload_service import save_upload

router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("/{category}", response_model=UploadResponse)
def upload_file(
    category: str,
    file: UploadFile = File(...),
    _admin: models.AdminUser = Depends(get_current_admin),
):
    url = save_upload(file, category)
    return UploadResponse(url=url, filename=file.filename or "")
