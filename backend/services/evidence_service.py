import os
import hashlib
import shutil
from sqlalchemy.orm import Session
from fastapi import HTTPException, UploadFile
from models.evidence import Evidence
from models.file import EvidenceFile
from schemas.evidence import EvidenceCreate
from services.log_service import create_log

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")


def create_evidence(db: Session, payload: EvidenceCreate, user_id: int) -> Evidence:
    evidence = Evidence(
        title=payload.title,
        description=payload.description,
        created_by=user_id
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)

    create_log(db, evidence_id=evidence.id, user_id=user_id,
               action="EVIDENCE_CREATED", remarks=f"Title: {evidence.title}")
    return evidence


def get_all_evidence(db: Session) -> list[Evidence]:
    return db.query(Evidence).all()


def get_evidence_by_id(db: Session, evidence_id: int) -> Evidence:
    evidence = db.query(Evidence).filter(Evidence.id == evidence_id).first()
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence not found")
    return evidence


def upload_file(db: Session, evidence_id: int, file: UploadFile, user_id: int) -> EvidenceFile:
    evidence = get_evidence_by_id(db, evidence_id)

    dest_dir = os.path.join(UPLOAD_DIR, str(evidence_id))
    os.makedirs(dest_dir, exist_ok=True)
    dest_path = os.path.join(dest_dir, file.filename)

    sha256 = hashlib.sha256()
    with open(dest_path, "wb") as out:
        while chunk := file.file.read(8192):
            sha256.update(chunk)
            out.write(chunk)

    hash_value = sha256.hexdigest()

    evidence_file = EvidenceFile(
        evidence_id=evidence_id,
        original_filename=file.filename,
        stored_path=dest_path,
        hash_value=hash_value,
        uploaded_by=user_id
    )
    db.add(evidence_file)
    db.commit()
    db.refresh(evidence_file)

    create_log(db, evidence_id=evidence_id, user_id=user_id,
               action="FILE_UPLOADED",
               remarks=f"File: {file.filename} | SHA-256: {hash_value}")
    return evidence_file


def verify_file(db: Session, evidence_id: int, file_id: int, user_id: int) -> dict:
    evidence_file = db.query(EvidenceFile).filter(
        EvidenceFile.id == file_id,
        EvidenceFile.evidence_id == evidence_id
    ).first()

    if not evidence_file:
        raise HTTPException(status_code=404, detail="File not found")

    sha256 = hashlib.sha256()
    try:
        with open(evidence_file.stored_path, "rb") as f:
            while chunk := f.read(8192):
                sha256.update(chunk)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Physical file missing from storage")

    current_hash = sha256.hexdigest()
    is_intact = current_hash == evidence_file.hash_value

    result_remark = (
        f"File: {evidence_file.original_filename} | "
        f"Stored: {evidence_file.hash_value} | "
        f"Computed: {current_hash} | "
        f"Result: {'PASS' if is_intact else 'FAIL - TAMPERED'}"
    )

    create_log(db, evidence_id=evidence_id, user_id=user_id,
               action="INTEGRITY_VERIFIED", remarks=result_remark)

    return {
        "file_id": file_id,
        "filename": evidence_file.original_filename,
        "stored_hash": evidence_file.hash_value,
        "computed_hash": current_hash,
        "intact": is_intact
    }