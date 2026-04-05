from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.dependancies import get_current_user, require_role
from models.user import User
from schemas.transfer import TransferCreate, TransferUpdate, TransferOut
from services.transfer_service import initiate_transfer, update_transfer_status, get_all_transfers

router = APIRouter(prefix="/transfer", tags=["Transfer"])


@router.post("", response_model=TransferOut)
def create_transfer(
    payload: TransferCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("officer", "admin"))
):
    return initiate_transfer(db, payload, current_user.id)


@router.get("", response_model=List[TransferOut])
def list_transfers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_all_transfers(db)


@router.patch("/{transfer_id}", response_model=TransferOut)
def resolve_transfer(
    transfer_id: int,
    payload: TransferUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return update_transfer_status(db, transfer_id, payload.status, current_user.id)