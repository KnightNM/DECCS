from datetime import datetime
from pydantic import BaseModel
from .user import UserOut


class FileOut(BaseModel):
    id: int
    evidence_id: int
    original_filename: str
    hash_value: str
    uploaded_at: datetime
    uploaded_by: int
    uploader: UserOut

    model_config = {"from_attributes": True}