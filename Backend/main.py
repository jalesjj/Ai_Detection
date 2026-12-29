import joblib
import pandas as pd
import pdfplumber
import io
import json
import os
import re
import uuid
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy import text as sql_text
from sqlalchemy.orm import Session
import stilometri_v1
import stilometri_v2
import stilometri_v3
from database import Base, engine, SessionLocal, get_db, User, DetectionHistory, ModelVersionSetting
from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    get_optional_user,
    seed_default_users,
)

STILOMETRI_MODELS = {
    "v1": stilometri_v1,
    "v2": stilometri_v2,
    "v3": stilometri_v3,
}
ACTIVE_STILOMETRI_VERSION = "v3"

app = FastAPI(title="Detektor AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class TextInput(BaseModel):
    text: str
    file_name: Optional[str] = None
    pdf_path: Optional[str] = None
    batch_id: Optional[str] = None


class AuthInput(BaseModel):
    username: str
    password: str


class ProfileUpdateInput(BaseModel):
    new_username: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None


class ModelSelectInput(BaseModel):
    version: str


UPLOAD_DIR = "uploads"


@app.on_event("startup")
def on_startup():
    global ACTIVE_STILOMETRI_VERSION
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        db.execute(sql_text("ALTER TABLE detection_history ADD COLUMN IF NOT EXISTS pdf_path VARCHAR(500);"))
        db.execute(sql_text("ALTER TABLE detection_history ADD COLUMN IF NOT EXISTS batch_id VARCHAR(64);"))
        db.execute(sql_text("ALTER TABLE detection_history ADD COLUMN IF NOT EXISTS fitur_json TEXT;"))
        db.execute(sql_text("ALTER TABLE detection_history ADD COLUMN IF NOT EXISTS model_version VARCHAR(20);"))
        db.commit()
        seed_default_users(db)

        for ver in STILOMETRI_MODELS.keys():
            exists = db.query(ModelVersionSetting).filter(ModelVersionSetting.version == ver).first()
            if not exists:
                db.add(ModelVersionSetting(model_group="stilometri", version=ver, status="nonaktif"))
        db.commit()

        active_row = (
            db.query(ModelVersionSetting)
            .filter(ModelVersionSetting.model_group == "stilometri", ModelVersionSetting.status == "aktif")
            .first()
        )
        if active_row and active_row.version in STILOMETRI_MODELS:
            ACTIVE_STILOMETRI_VERSION = active_row.version
        else:
            v3_row = db.query(ModelVersionSetting).filter(ModelVersionSetting.version == "v3").first()
            if v3_row:
                v3_row.status = "aktif"
                db.commit()
            ACTIVE_STILOMETRI_VERSION = "v3"
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "Detektor AI Backend aktif"}


@app.post("/api/auth/register")
def register(payload: AuthInput, db: Session = Depends(get_db)):
    username = payload.username.strip()
    if len(username) < 3 or len(payload.password) < 4:
        raise HTTPException(status_code=400, detail="Username min 3 chars and password min 4 chars")
    if db.query(User).filter(User.username == username).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    user = User(
        username=username,
        password_hash=hash_password(payload.password),
        role="publik",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user)
    return {
        "access_token": token,
        "user": {"id": user.id, "username": user.username, "role": user.role},
    }


@app.post("/api/auth/login")
def login(payload: AuthInput, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == payload.username.strip()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
    token = create_access_token(user)
    return {
        "access_token": token,
        "user": {"id": user.id, "username": user.username, "role": user.role},
    }


@app.get("/api/auth/me")
def me(current_user: User = Depends(get_current_user)):
    return {"id": current_user.id, "username": current_user.username, "role": current_user.role}


@app.put("/api/auth/profile")
def update_profile(
    payload: ProfileUpdateInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.new_username is not None and payload.new_username.strip():
        new_name = payload.new_username.strip()
        if len(new_name) < 3:
            raise HTTPException(status_code=400, detail="Username minimal 3 karakter")
        existing = db.query(User).filter(User.username == new_name, User.id != current_user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username sudah dipakai")
        current_user.username = new_name

    if payload.new_password:
        if not payload.current_password or not verify_password(payload.current_password, current_user.password_hash):
            raise HTTPException(status_code=400, detail="Password lama salah")
        if len(payload.new_password) < 4:
            raise HTTPException(status_code=400, detail="Password baru minimal 4 karakter")
        current_user.password_hash = hash_password(payload.new_password)

    db.commit()
    db.refresh(current_user)
    token = create_access_token(current_user)
    return {
        "access_token": token,
        "user": {"id": current_user.id, "username": current_user.username, "role": current_user.role},
    }


@app.post("/api/upload")
async def upload_pdf(file: UploadFile = File(...)):
    contents = await file.read()
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    safe_name = re.sub(r'[^a-zA-Z0-9._-]', '_', file.filename or 'document.pdf')
    saved_name = f"{uuid.uuid4().hex}_{safe_name}"
    with open(os.path.join(UPLOAD_DIR, saved_name), "wb") as f:
        f.write(contents)

    teks = ""
    with pdfplumber.open(io.BytesIO(contents)) as pdf:
        for page in pdf.pages:
            teks += (page.extract_text() or "") + " "
    teks = re.sub(r'-\n', '', teks)
    teks = re.sub(r'\n', ' ', teks)
    teks = re.sub(r' +', ' ', teks)
    return {"text": teks.strip(), "pdf_path": saved_name}


@app.post("/api/predict")
def predict(
    input: TextInput,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    teks_bersih = re.sub(r'\s+', ' ', input.text).strip()
    active_model = STILOMETRI_MODELS[ACTIVE_STILOMETRI_VERSION]
    hasil = active_model.predict(teks_bersih)
    label_str = hasil["label"]
    confidence = hasil["confidence"]
    prob_human = hasil["prob_human"]
    prob_ai = hasil["prob_ai"]
    fitur = hasil["fitur"]

    if current_user:
        history = DetectionHistory(
            user_id=current_user.id,
            file_name=input.file_name,
            pdf_path=input.pdf_path,
            batch_id=input.batch_id,
            text_preview=teks_bersih,
            label=label_str,
            confidence=confidence,
            prob_human=prob_human,
            prob_ai=prob_ai,
            fitur_json=json.dumps(fitur) if fitur else None,
            model_version=hasil.get("model_version"),
        )
        db.add(history)
        db.commit()

    return {
        "label": label_str,
        "confidence": confidence,
        "detail": {
            "prob_human": prob_human,
            "prob_ai": prob_ai,
        },
        "fitur": fitur,
        "model_version": hasil["model_version"],
        "model_accuracy": hasil["model_accuracy"],
    }


@app.get("/api/riwayat")
def get_riwayat(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(DetectionHistory)
        .filter(DetectionHistory.user_id == current_user.id)
        .order_by(DetectionHistory.created_at.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "id": r.id,
            "username": r.user.username if r.user else "-",
            "file_name": r.file_name,
            "has_pdf": bool(r.pdf_path and os.path.exists(os.path.join(UPLOAD_DIR, r.pdf_path))),
            "batch_id": r.batch_id,
            "text_preview": r.text_preview,
            "label": r.label,
            "confidence": r.confidence,
            "prob_human": r.prob_human,
            "prob_ai": r.prob_ai,
            "fitur": json.loads(r.fitur_json) if r.fitur_json else None,
            "model_version": r.model_version,
            "created_at": (r.created_at.isoformat() + "Z") if r.created_at else None,
        }
        for r in rows
    ]


@app.get("/api/riwayat/{history_id}/pdf")
def get_riwayat_pdf(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(DetectionHistory)
        .filter(DetectionHistory.id == history_id, DetectionHistory.user_id == current_user.id)
        .first()
    )
    if not row or not row.pdf_path:
        raise HTTPException(status_code=404, detail="PDF not found")
    file_path = os.path.join(UPLOAD_DIR, row.pdf_path)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="PDF file missing on server")
    return FileResponse(file_path, media_type="application/pdf", filename=row.file_name or "document.pdf")


@app.delete("/api/riwayat/{history_id}")
def delete_riwayat(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(DetectionHistory)
        .filter(DetectionHistory.id == history_id, DetectionHistory.user_id == current_user.id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="History not found")
    if row.pdf_path:
        file_path = os.path.join(UPLOAD_DIR, row.pdf_path)
        if os.path.exists(file_path):
            os.remove(file_path)
    db.delete(row)
    db.commit()
    return {"message": "Deleted"}


@app.get("/api/admin/models")
def get_admin_models(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    active_info = STILOMETRI_MODELS[ACTIVE_STILOMETRI_VERSION].get_info()
    return [
        {
            "id": 1,
            "tag": "Model 1",
            "name": "Stilometri",
            "status": "Active",
            "active_version": ACTIVE_STILOMETRI_VERSION,
            "available_versions": [
                stilometri_v1.get_info(),
                stilometri_v2.get_info(),
                stilometri_v3.get_info(),
            ],
            "accuracy": active_info["accuracy"],
            "model_file": active_info["model_file"],
            "features_count": active_info["features_count"],
            "threshold": active_info["threshold"],
        },
        {
            "id": 2,
            "tag": "Model 2",
            "name": "BERT + CRF",
            "status": "Not Built Yet",
            "accuracy": "-",
            "model_file": "-",
            "features_count": 0,
            "threshold": None,
        },
    ]


@app.post("/api/admin/models/select")
def select_admin_model(
    payload: ModelSelectInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    global ACTIVE_STILOMETRI_VERSION
    if current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    if payload.version not in STILOMETRI_MODELS:
        raise HTTPException(status_code=400, detail="Versi model tidak valid. Pilih 'v1', 'v2', atau 'v3'.")

    rows = db.query(ModelVersionSetting).filter(ModelVersionSetting.model_group == "stilometri").all()
    for row in rows:
        row.status = "aktif" if row.version == payload.version else "nonaktif"
    db.commit()

    ACTIVE_STILOMETRI_VERSION = payload.version
    return {
        "message": f"Model 1 berhasil diganti ke {payload.version}",
        "active_version": ACTIVE_STILOMETRI_VERSION,
        "info": STILOMETRI_MODELS[ACTIVE_STILOMETRI_VERSION].get_info(),
    }
