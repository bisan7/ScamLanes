
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.auth_dependencies import get_current_user
from app.database.connection import get_db
from app.models import User
from app.schemas.scan import ScanCreate, ScanResponse
from app.services.url_analyzer import InvalidUrlError
from app.services.scan_service import (
    create_scan,
    get_user_scans,
    delete_user_scan,
)

router = APIRouter(prefix="/api/scans", tags=["Scan History"])


@router.post("/", response_model=ScanResponse, status_code=status.HTTP_201_CREATED)
def save_scan(
    payload: ScanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_scan(payload, current_user.id, db)
    except InvalidUrlError:
        raise HTTPException(status_code=422, detail="Invalid URL.")


@router.get("/", response_model=list[ScanResponse])
def list_scans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_scans(current_user.id, db)


@router.delete("/{scan_id}")
def remove_scan(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_user_scan(scan_id, current_user.id, db)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan not found.",
        )

    return {"message": "Scan deleted successfully."}
