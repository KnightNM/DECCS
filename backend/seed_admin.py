from database import SessionLocal
from models.user import User, RoleEnum
from services.auth_service import hash_password

db = SessionLocal()

existing = db.query(User).filter(User.email == "admin@deccs.gov").first()
if existing:
    print("Admin already exists.")
else:
    admin = User(
        name="System Admin",
        email="admin@deccs.gov",
        password_hash=hash_password("admin1234"),
        role=RoleEnum.admin
    )
    db.add(admin)
    db.commit()
    print("Admin created: admin@deccs.gov / admin1234")

db.close()