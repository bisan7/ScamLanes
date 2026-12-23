
import json

from sqlalchemy.orm import Session

from app.models import Scan
from app.schemas.scan import ScanCreate
from app.services.message_analyzer import analyze_message
from app.services.qr_analyzer import analyze_decoded
from app.services.url_analyzer import analyze_url

ANALYZERS = {"message": analyze_message, "url": analyze_url, "qr": analyze_decoded}


def create_scan(payload: ScanCreate, user_id: int, db: Session) -> Scan:
    # The score is computed here: values sent by the browser are not trusted.
    result = ANALYZERS[payload.scan_type](payload.input_data)

    scan = Scan(
        user_id=user_id,
        scan_type=payload.scan_type,
        input_data=payload.input_data,
        risk_score=result["score"],
        risk_level=result["level"],
        result_json=json.dumps(result, ensure_ascii=False),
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
