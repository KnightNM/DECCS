from sqlalchemy.orm import Session
from models.custody_log import CustodyLog


def create_log(
    db: Session,
    evidence_id: int,
    user_id: int,
    action: str,
    remarks: str = None
) -> CustodyLog:
    log = CustodyLog(
        evidence_id=evidence_id,
        user_id=user_id,
        action=action,
        remarks=remarks
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def get_logs_for_evidence(db: Session, evidence_id: int) -> list[CustodyLog]:
    return (
        db.query(CustodyLog)
        .filter(CustodyLog.evidence_id == evidence_id)
        .order_by(CustodyLog.timestamp.asc())
        .all()
    )