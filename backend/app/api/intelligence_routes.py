ضfrom fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.auth_dependencies import get_current_user
from app.database.connection import get_db
from app.models import User, Report
from app.schemas.intelligence import IntelligenceAnalysisResponse
from app.services.intelligence_service import find_similar_reports


router = APIRouter(
    prefix="/api/intelligence",
    tags=["Intelligence Matching"],
)


@router.get(
    "/matches/{report_id}",
    response_model=IntelligenceAnalysisResponse,
)
def get_report_matches(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report = (
        db.query(Report)
        .filter(Report.id == report_id)
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found.",
        )

    if report.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to analyze this report.",
        )

    matches = find_similar_reports(
        report_id,
        db,
        include_unconfirmed=current_user.role == "admin",
    )

    return {
        "report_id": report_id,
        "total_matches": len(matches),
        "matches": matches,
    }
