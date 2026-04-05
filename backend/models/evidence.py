from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)

    creator = relationship("User", foreign_keys=[created_by])
    files = relationship("EvidenceFile", back_populates="evidence", cascade="all, delete-orphan")
    custody_logs = relationship("CustodyLog", back_populates="evidence")
    transfers = relationship("Transfer", back_populates="evidence")