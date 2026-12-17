
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.auth_dependencies import get_current_user
from app.database.connection import get_db
from app.models import User
from app.schemas.report import ReportResponse
from app.services.threat_service import get_confirmed_threats

router = APIRouter(prefix="/api/threats", tags=["Threat Intelligence"])


@router.get("/", response_model=list[ReportResponse])
def list_confirmed_threats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_confirmed_threats(db)
