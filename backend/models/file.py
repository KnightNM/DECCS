from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class EvidenceFile(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    evidence_id = Column(Integer, ForeignKey("evidence.id"), nullable=False)
    original_filename = Column(String, nullable=False)
    stored_path = Column(String, nullable=False)
    hash_value = Column(String(64), nullable=False)  # SHA-256 hex = 64 chars
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)

    evidence = relationship("Evidence", back_populates="files")
    uploader = relationship("User", foreign_keys=[uploaded_by])