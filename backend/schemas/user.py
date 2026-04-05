from enum import Enum
from pydantic import BaseModel, EmailStr


class RoleEnum(str, Enum):
    officer = "officer"
    analyst = "analyst"
    admin = "admin"


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: RoleEnum = RoleEnum.officer


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: RoleEnum

    model_config = {"from_attributes": True}