from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
import os

from database import get_db
from auth.dependancies import get_current_user, require_role
from models.user import User
from models.file import EvidenceFile
from schemas.evidence import EvidenceCreate, EvidenceOut
from schemas.file import FileOut
from services.evidence_service import (
    create_evidence,
    get_all_evidence,
    get_evidence_by_id,
    upload_file,
    verify_file,
)

router = APIRouter(prefix="/evidence", tags=["Evidence"])


@router.post("", response_model=EvidenceOut)
def register_evidence(
    payload: EvidenceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("officer", "admin"))
):
    return create_evidence(db, payload, current_user.id)


@router.get("", response_model=List[EvidenceOut])
def list_evidence(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_all_evidence(db)


@router.get("/{evidence_id}", response_model=EvidenceOut)
def get_evidence(
    evidence_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_evidence_by_id(db, evidence_id)


@router.post("/{evidence_id}/files", response_model=FileOut)
def upload_evidence_file(
    evidence_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("officer", "admin"))
):
    return upload_file(db, evidence_id, file, current_user.id)


@router.get("/{evidence_id}/files", response_model=List[FileOut])
def list_evidence_files(
    evidence_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    evidence = get_evidence_by_id(db, evidence_id)
    return evidence.files


@router.get("/{evidence_id}/files/{file_id}/download")
def download_file(
    evidence_id: int,
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    evidence_file = db.query(EvidenceFile).filter(
        EvidenceFile.id == file_id,
        EvidenceFile.evidence_id == evidence_id
    ).first()
    if not evidence_file:
        raise HTTPException(status_code=404, detail="File not found")
    if not os.path.exists(evidence_file.stored_path):
        raise HTTPException(status_code=404, detail="Physical file missing from storage")
    return FileResponse(
        path=evidence_file.stored_path,
        filename=evidence_file.original_filename,
        media_type="application/octet-stream"
    )


@router.post("/{evidence_id}/verify/{file_id}")
def verify_evidence_file(
    evidence_id: int,
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("analyst", "admin"))
):
    return verify_file(db, evidence_id, file_id, current_user.id)