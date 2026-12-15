
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.auth_dependencies import get_current_user, get_admin_user
from app.database.connection import get_db
from app.models import User
from app.schemas.report import ReportCreate, ReportReview, ReportResponse
from app.services.report_service import (
    create_report,
    get_user_reports,
    get_all_reports,
    review_report,
)

router = APIRouter(prefix="/api/reports", tags=["Scam Reports"])


@router.post(
    "/",
    response_model=ReportResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_report(
    payload: ReportCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_report(payload, current_user.id, db)


@router.get("/my", response_model=list[ReportResponse])
def list_my_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_reports(current_user.id, db)


@router.get("/", response_model=list[ReportResponse])
def list_all_reports(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    return get_all_reports(db)


@router.patch("/{report_id}/review", response_model=ReportResponse)
def update_report_review(
    report_id: int,
    payload: ReportReview,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    report = review_report(report_id, payload, db)

    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found.",
        )

    return report
