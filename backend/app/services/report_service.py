
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import Report
from app.schemas.report import ReportCreate, ReportReview


def create_report(payload: ReportCreate, user_id: int, db: Session) -> Report:
    report = Report(
        user_id=user_id,
        report_type=payload.report_type,
        content=payload.content.strip(),
        description=payload.description.strip() if payload.description else None,
        status="Pending",
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return report


def get_user_reports(user_id: int, db: Session):
    return (
        db.query(Report)
        .filter(Report.user_id == user_id)
        .order_by(Report.created_at.desc())
        .all()
    )


def get_all_reports(db: Session):
    return (
        db.query(Report)
        .order_by(Report.created_at.desc())
        .all()
    )


def review_report(
    report_id: int,
    payload: ReportReview,
    db: Session,
):
    report = db.query(Report).filter(Report.id == report_id).first()

    if not report:
        return None

    report.status = payload.status
    report.admin_note = payload.admin_note
    report.reviewed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(report)

    return report
