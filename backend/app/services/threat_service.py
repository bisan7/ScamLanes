
from sqlalchemy.orm import Session

from app.models import Report


def get_confirmed_threats(db: Session):
    return (
        db.query(Report)
        .filter(Report.status == "Confirmed")
        .order_by(Report.reviewed_at.desc())
        .all()
    )
