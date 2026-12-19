import joblib
import pandas as pd
from feature_extractor import ekstrak_semua_fitur

MODEL_VERSION = "v1"
MODEL_NAME = "Stilometri"
MODEL_PATH = "models/stilometri/rf_stilometri_no_contraction.pkl"
KOLOM_PATH = "models/stilometri/rf_kolom_fitur_no_contraction.pkl"
THRESHOLD = 0.6
ACCURACY = "89.87%"

model = joblib.load(MODEL_PATH)
kolom = joblib.load(KOLOM_PATH)


def get_info():
    return {
        "version": MODEL_VERSION,
        "name": f"{MODEL_NAME} ({MODEL_VERSION})",
        "accuracy": ACCURACY,
        "model_file": MODEL_PATH,
        "features_count": len(kolom),
        "threshold": THRESHOLD,
    }


def predict(teks_bersih: str):
    fitur = ekstrak_semua_fitur(teks_bersih)
    df = pd.DataFrame([fitur])[kolom]
    proba = model.predict_proba(df)[0]
    skor_ai = float(proba[1])
    label = 1 if skor_ai >= THRESHOLD else 0
    confidence = round(float(max(proba)) * 100, 2)
    label_str = "AI-Generated" if label == 1 else "Human-Written"
    prob_human = round(float(proba[0]) * 100, 2)
    prob_ai = round(float(proba[1]) * 100, 2)
    return {
        "label": label_str,
        "confidence": confidence,
        "prob_human": prob_human,
        "prob_ai": prob_ai,
        "fitur": fitur,
        "model_version": MODEL_VERSION,
        "model_accuracy": ACCURACY,
    }
