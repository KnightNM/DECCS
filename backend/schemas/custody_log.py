from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from .user import UserOut


class CustodyLogOut(BaseModel):
    id: int
    evidence_id: int
    user_id: int
    action: str
    timestamp: datetime
    remarks: Optional[str]
    user: UserOut

    model_config = {"from_attributes": True}