from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.dependancies import get_current_user
from models.user import User
from schemas.custody_log import CustodyLogOut
from services.log_service import get_logs_for_evidence

router = APIRouter(prefix="/logs", tags=["Logs"])


@router.get("/{evidence_id}", response_model=List[CustodyLogOut])
def get_custody_logs(
    evidence_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_logs_for_evidence(db, evidence_id)