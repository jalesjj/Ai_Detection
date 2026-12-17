import joblib
import pandas as pd
import pdfplumber
import io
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
from feature_extractor import ekstrak_semua_fitur
from database import Base, engine, SessionLocal, get_db, User, DetectionHistory
from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    get_optional_user,
    seed_default_users,
)

MODEL_PATH = "models/rf_stilometri_no_contraction.pkl"
KOLOM_PATH = "models/rf_kolom_fitur_no_contraction.pkl"

model = joblib.load(MODEL_PATH)
kolom = joblib.load(KOLOM_PATH)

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


UPLOAD_DIR = "uploads"


@app.on_event("startup")
def on_startup():
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        db.execute(sql_text("ALTER TABLE detection_history ADD COLUMN IF NOT EXISTS pdf_path VARCHAR(500);"))
        db.execute(sql_text("ALTER TABLE detection_history ADD COLUMN IF NOT EXISTS batch_id VARCHAR(64);"))
        db.commit()
        seed_default_users(db)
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
    fitur = ekstrak_semua_fitur(teks_bersih)
    df = pd.DataFrame([fitur])[kolom]
    THRESHOLD = 0.6
    proba = model.predict_proba(df)[0]
    skor_ai = float(proba[1])
    label = 1 if skor_ai >= THRESHOLD else 0
    confidence = round(float(max(proba)) * 100, 2)
    label_str = "AI-Generated" if label == 1 else "Human-Written"
    prob_human = round(float(proba[0]) * 100, 2)
    prob_ai = round(float(proba[1]) * 100, 2)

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
