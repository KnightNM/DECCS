import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

from database import engine, Base
import models  # ensures all models are registered with Base

from routers import (
    auth_router,
    evidence_router,
    transfer_router,
    logs_router,
    admin_router,
)

load_dotenv()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Create all tables (use Alembic in production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Digital Evidence Chain of Custody System",
    version="1.0.0",
    description="DECCS — Immutable evidence tracking with role-based access control"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files statically (for preview — download via API endpoint)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(auth_router)
app.include_router(evidence_router)
app.include_router(transfer_router)
app.include_router(logs_router)
app.include_router(admin_router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "DECCS API running"}