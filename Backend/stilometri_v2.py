import re
import joblib
import numpy as np
import pandas as pd
from collections import Counter
from nltk.tokenize import sent_tokenize
from spellchecker import SpellChecker
from feature_extractor import nlp, fonologis, morfologis, leksikal, keterbacaan

MODEL_VERSION = "v2"
MODEL_NAME = "Stilometri"
MODEL_PATH = "models/stilometri_v2/rf_stilometri_v2_f3best.pkl"
KOLOM_PATH = "models/stilometri_v2/rf_kolom_fitur_v2.pkl"
THRESHOLD = 0.70
ACCURACY = "93.33%"

model = joblib.load(MODEL_PATH)
kolom = joblib.load(KOLOM_PATH)

_SPELL = SpellChecker()
POLA_KATA = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)?")
POLA_KONTRAKSI = re.compile(r"\b\w+(?:n't|'re|'ve|'ll|'d|'m|'s|'t)\b", re.IGNORECASE)


def sintaktis_v2(text: str):
    jendela = text[:5000]
    doc = nlp(jendela)

    adj_mod = sum(1 for t in doc if t.dep_ == "amod")
    dir_obj = sum(1 for t in doc if t.dep_ == "dobj")
    conj_use = sum(1 for t in doc if t.dep_ == "conj")
    prep_obj = sum(1 for t in doc if t.dep_ == "pobj")
    prep_use = sum(1 for t in doc if t.dep_ == "prep")

    bagi = max(len(jendela.split()), 1)
    return (
        adj_mod / bagi * 100,
        dir_obj / bagi * 100,
        conj_use / bagi * 100,
        prep_obj / bagi * 100,
        prep_use / bagi * 100,
    )


def ketidaksempurnaan_manusia(text: str):
    kata = text.split()
    n_kata = len(kata)

    kontraksi = POLA_KONTRAKSI.findall(text)
    contraction_count = len(kontraksi)
    contraction_ratio_per100 = contraction_count / max(n_kata, 1) * 100

    kalimat = sent_tokenize(text)
    panjang = [len([w for w in k.split() if any(c.isalpha() for c in w)]) for k in kalimat]
    panjang = [p for p in panjang if p > 0]
    sent_len_std = float(np.std(panjang, ddof=0)) if len(panjang) >= 2 else 0.0

    kata_kecil = [w.lower() for w in POLA_KATA.findall(text)][:100]
    windowed_ttr = len(set(kata_kecil)) / len(kata_kecil) if kata_kecil else 0.0

    kata_semua = [w.lower() for w in POLA_KATA.findall(text)]
    if len(kata_semua) < 2:
        bigram_rep_rate = 0.0
    else:
        bigram = list(zip(kata_semua, kata_semua[1:]))
        hitung = Counter(bigram)
        ulang = sum(c - 1 for c in hitung.values() if c > 1)
        bigram_rep_rate = ulang / len(bigram)

    kata_typo = [w.lower() for w in POLA_KATA.findall(text)]
    kata_typo = [w for w in kata_typo if len(w) > 1]
    if not kata_typo:
        typo_rate = 0.0
    else:
        tidak_dikenal = _SPELL.unknown(kata_typo)
        typo_rate = len(tidak_dikenal) / len(kata_typo)

    return (
        contraction_count,
        contraction_ratio_per100,
        sent_len_std,
        windowed_ttr,
        bigram_rep_rate,
        typo_rate,
    )


def ekstrak_semua_fitur_v2(text: str):
    try:
        f1, f2, f3 = fonologis(text)
        f4, f5, f6, f7, f8, f9, f10 = morfologis(text)
        f11, f12, f13, f14, f15 = sintaktis_v2(text)
        f16, f17, f18, f19 = leksikal(text)
        f20, f21, f22, f23 = keterbacaan(text)
        f24, f25, f26, f27, f28, f29 = ketidaksempurnaan_manusia(text)

        return {
            "voiced_ratio": f1,
            "voiceless_ratio": f2,
            "vowel_ratio": f3,
            "noun_ratio": f4,
            "pronoun_ratio": f5,
            "verb_ratio": f6,
            "aux_verb_ratio": f7,
            "prep_ratio": f8,
            "conj_ratio": f9,
            "adverb_ratio": f10,
            "adj_modifier_per100": f11,
            "direct_obj_per100": f12,
            "conj_usage_per100": f13,
            "prep_obj_per100": f14,
            "prep_usage_per100": f15,
            "difficult_ratio": f16,
            "content_func_ratio": f17,
            "avg_word_len": f18,
            "lexical_richness": f19,
            "avg_sentence_length": f20,
            "flesch_reading_ease": f21,
            "hapax_legomenon_rate": f22,
            "gunning_fog": f23,
            "contraction_count": f24,
            "contraction_ratio_per100": f25,
            "sent_len_std": f26,
            "windowed_ttr": f27,
            "bigram_rep_rate": f28,
            "typo_rate": f29,
        }
    except Exception:
        return {k: 0.0 for k in kolom}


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
    fitur = ekstrak_semua_fitur_v2(teks_bersih)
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
