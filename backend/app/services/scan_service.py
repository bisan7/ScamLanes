
import json

from sqlalchemy.orm import Session

from app.models import Scan
from app.schemas.scan import ScanCreate


def create_scan(payload: ScanCreate, user_id: int, db: Session) -> Scan:
    scan = Scan(
        user_id=user_id,
        scan_type=payload.scan_type,
        input_data=payload.input_data,
        risk_score=payload.risk_score,
        risk_level=payload.risk_level,
        result_json=payload.result_json,
    )

    db.add(scan)
    db.commit()
    db.refresh(scan)

    return scan


def get_user_scans(user_id: int, db: Session, limit: int = 50):
    return (
        db.query(Scan)
        .filter(Scan.user_id == user_id)
        .order_by(Scan.created_at.desc())
        .limit(limit)
        .all()
    )


def delete_user_scan(scan_id: int, user_id: int, db: Session) -> bool:
    scan = (
        db.query(Scan)
        .filter(
            Scan.id == scan_id,
            Scan.user_id == user_id,
        )
        .first()
    )

    if not scan:
        return False

    db.delete(scan)
    db.commit()
    return True
