from datetime import datetime
from enum import Enum
from pydantic import BaseModel
from .user import UserOut
from .evidence import EvidenceOut


class TransferStatus(str, Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"


class TransferCreate(BaseModel):
    evidence_id: int
    to_user: int


class TransferUpdate(BaseModel):
    status: TransferStatus


class TransferOut(BaseModel):
    id: int
    evidence_id: int
    from_user: int
    to_user: int
    status: TransferStatus
    created_at: datetime
    sender: UserOut
    receiver: UserOut

    model_config = {"from_attributes": True}