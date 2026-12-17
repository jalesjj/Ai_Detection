import joblib
import pandas as pd
import pdfplumber
import io
import re
import os
from datetime import datetime, timedelta
from typing import Optional
import bcrypt
import jwt
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from feature_extractor import ekstrak_semua_fitur

MODEL_PATH = "models/rf_stilometri_no_contraction.pkl"
KOLOM_PATH = "models/rf_kolom_fitur_no_contraction.pkl"

model = joblib.load(MODEL_PATH)
kolom = joblib.load(KOLOM_PATH)

JWT_SECRET = os.getenv("JWT_SECRET", "aidetector-secret-key-2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24
security = HTTPBearer(auto_error=False)

# In-memory storage (tanpa database)
USERS = {
    "admin": {
        "id": 1,
        "username": "admin",
        "password_hash": bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode("utf-8"),
        "role": "admin",
    },
    "publik": {
        "id": 2,
        "username": "publik",
        "password_hash": bcrypt.hashpw(b"publik123", bcrypt.gensalt()).decode("utf-8"),
        "role": "publik",
    },
}
NEXT_USER_ID = 3
DETECTION_HISTORY = []
NEXT_HISTORY_ID = 1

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


class AuthInput(BaseModel):
    username: str
    password: str


def create_access_token(user: dict) -> str:
    payload = {
        "sub": str(user["id"]),
        "username": user["username"],
        "role": user["role"],
        "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[dict]:
    if not credentials:
        return None
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return USERS.get(payload.get("username"))
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")


def get_current_user(user: Optional[dict] = Depends(get_optional_user)) -> dict:
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    return user


@app.get("/")
def root():
    return {"message": "Detektor AI Backend aktif"}


@app.post("/api/auth/register")
def register(payload: AuthInput):
    global NEXT_USER_ID
    username = payload.username.strip()
    if len(username) < 3 or len(payload.password) < 4:
        raise HTTPException(status_code=400, detail="Username min 3 chars and password min 4 chars")
    if username in USERS:
        raise HTTPException(status_code=400, detail="Username already exists")
    user = {
        "id": NEXT_USER_ID,
        "username": username,
        "password_hash": bcrypt.hashpw(payload.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8"),
        "role": "publik",
    }
    NEXT_USER_ID += 1
    USERS[username] = user
    token = create_access_token(user)
    return {
        "access_token": token,
        "user": {"id": user["id"], "username": user["username"], "role": user["role"]},
    }


@app.post("/api/auth/login")
def login(payload: AuthInput):
    user = USERS.get(payload.username.strip())
    if not user or not bcrypt.checkpw(payload.password.encode("utf-8"), user["password_hash"].encode("utf-8")):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
    token = create_access_token(user)
    return {
        "access_token": token,
        "user": {"id": user["id"], "username": user["username"], "role": user["role"]},
    }


@app.get("/api/auth/me")
def me(current_user: dict = Depends(get_current_user)):
    return {"id": current_user["id"], "username": current_user["username"], "role": current_user["role"]}


@app.post("/api/upload")
async def upload_pdf(file: UploadFile = File(...)):
    contents = await file.read()
    teks = ""
    with pdfplumber.open(io.BytesIO(contents)) as pdf:
        for page in pdf.pages:
            teks += (page.extract_text() or "") + " "
    teks = re.sub(r'-\n', '', teks)
    teks = re.sub(r'\n', ' ', teks)
    teks = re.sub(r' +', ' ', teks)
    return {"text": teks.strip()}


@app.post("/api/predict")
def predict(
    input: TextInput,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    global NEXT_HISTORY_ID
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
        DETECTION_HISTORY.insert(0, {
            "id": NEXT_HISTORY_ID,
            "user_id": current_user["id"],
            "username": current_user["username"],
            "file_name": input.file_name,
            "text_preview": teks_bersih[:300],
            "label": label_str,
            "confidence": confidence,
            "prob_human": prob_human,
            "prob_ai": prob_ai,
            "created_at": datetime.utcnow().isoformat(),
        })
        NEXT_HISTORY_ID += 1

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
def get_riwayat(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        return DETECTION_HISTORY[:100]
    return [h for h in DETECTION_HISTORY if h["user_id"] == current_user["id"]][:100]
