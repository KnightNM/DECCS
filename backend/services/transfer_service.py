from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from models.transfer import Transfer, TransferStatus
from schemas.transfer import TransferCreate
from services.log_service import create_log


def initiate_transfer(db: Session, payload: TransferCreate, from_user_id: int) -> Transfer:
    if payload.to_user == from_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot transfer to yourself"
        )

    existing = db.query(Transfer).filter(
        Transfer.evidence_id == payload.evidence_id,
        Transfer.status == TransferStatus.pending
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A pending transfer already exists for this evidence"
        )

    transfer = Transfer(
        evidence_id=payload.evidence_id,
        from_user=from_user_id,
        to_user=payload.to_user,
        status=TransferStatus.pending
    )
    db.add(transfer)
    db.commit()
    db.refresh(transfer)

    create_log(db, evidence_id=payload.evidence_id, user_id=from_user_id,
               action="TRANSFER_INITIATED",
               remarks=f"Transfer #{transfer.id} to user #{payload.to_user}")
    return transfer


def update_transfer_status(
    db: Session,
    transfer_id: int,
    new_status: TransferStatus,
    user_id: int
) -> Transfer:
    transfer = db.query(Transfer).filter(Transfer.id == transfer_id).first()
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found")
    if transfer.status != TransferStatus.pending:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transfer is already resolved"
        )

    transfer.status = new_status
    db.commit()
    db.refresh(transfer)

    action = "TRANSFER_ACCEPTED" if new_status == TransferStatus.accepted else "TRANSFER_REJECTED"
    create_log(db, evidence_id=transfer.evidence_id, user_id=user_id,
               action=action, remarks=f"Transfer #{transfer_id}")
    return transfer


def get_all_transfers(db: Session) -> list[Transfer]:
    return db.query(Transfer).order_by(Transfer.created_at.desc()).all()