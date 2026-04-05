from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from .user import UserOut


class EvidenceCreate(BaseModel):
    title: str
    description: Optional[str] = None


class EvidenceOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    created_at: datetime
    created_by: int
    creator: UserOut

    model_config = {"from_attributes": True}