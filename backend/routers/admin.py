from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from auth.dependancies import require_role
from models.user import User
from schemas.user import UserCreate, UserOut
from services.user_service import create_user, get_all_users

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post("/users", response_model=UserOut)
def admin_create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    return create_user(db, payload)


@router.get("/users", response_model=List[UserOut])
def admin_list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    return get_all_users(db)