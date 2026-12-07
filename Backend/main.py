import joblib
import pandas as pd
import pdfplumber
import io
import re
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from feature_extractor import ekstrak_semua_fitur

MODEL_PATH = "models/rf_stilometri_v1.pkl"
KOLOM_PATH = "models/rf_kolom_fitur.pkl"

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

@app.get("/")
def root():
    return {"message": "Detektor AI Backend aktif"}

@app.post("/api/upload")
async def upload_pdf(file: UploadFile = File(...)):
    contents = await file.read()
    teks = ""
    with pdfplumber.open(io.BytesIO(contents)) as pdf:
        for page in pdf.pages:
            teks += (page.extract_text() or "") + " "
    teks = re.sub(r'-\n', '', teks)        # gabung kata yang terpotong
    teks = re.sub(r'\n', ' ', teks)        # newline jadi spasi
    teks = re.sub(r' +', ' ', teks)        # hapus spasi ganda
    return {"text": teks.strip()}

@app.post("/api/predict")
def predict(input: TextInput):
    teks_bersih = re.sub(r'\s+', ' ', input.text).strip()
    fitur = ekstrak_semua_fitur(teks_bersih)
    df = pd.DataFrame([fitur])[kolom]
    THRESHOLD = 0.6
    proba     = model.predict_proba(df)[0]     # [prob_human, prob_ai]
    skor_ai   = float(proba[1])
    label     = 1 if skor_ai >= THRESHOLD else 0
    confidence = round(float(max(proba)) * 100, 2)
    return {
        "label"      : "AI-Generated" if label == 1 else "Human-Written",
        "confidence" : confidence,
        "detail": {
            "prob_human": round(float(proba[0]) * 100, 2),
            "prob_ai"   : round(float(proba[1]) * 100, 2),
        },
        "fitur": fitur
    }