
"""Fitur pendukung detektor teks AI.
File ini wajib berada di folder yang sama dengan file .pkl saat model di-load,
karena pipeline di dalam .pkl memakai class StilometriCepat dari sini.
"""
import re
import numpy as np
from sklearn.base import BaseEstimator, TransformerMixin

_RE_KATA = re.compile(r"[A-Za-z']+")
_RE_KALIMAT = re.compile(r"[^.!?]+[.!?]*")
_PRONOUN_1 = {"i", "me", "my", "mine", "we", "us", "our", "ours"}
_TRANSISI = {"additionally", "furthermore", "moreover", "however", "overall",
             "ultimately", "conclusion", "consequently", "therefore", "thus",
             "firstly", "secondly", "lastly", "while", "potential", "significant",
             "essential", "crucial", "various", "ensure"}

NAMA_FITUR = [
    "jumlah_kata", "rata_panjang_kata", "std_panjang_kata",
    "rata_panjang_kalimat", "std_panjang_kalimat", "burstiness_kalimat",
    "ttr", "hapax_rate", "rasio_koma", "rasio_tanda_tanya", "rasio_seru",
    "rasio_huruf_kapital", "rasio_angka", "rasio_kutip", "rasio_pronoun_1",
    "rasio_kata_transisi", "rasio_kontraksi", "rasio_awal_kalimat_kecil",
]


def rapikan_spasi(teks):
    """Samakan format teks: enter, tab, dan spasi ganda jadi satu spasi.
    Supaya model tidak menilai dari format (jumlah paragraf), tapi dari isi tulisan."""
    return re.sub(r"\s+", " ", str(teks)).strip()


class RapikanSpasi(BaseEstimator, TransformerMixin):
    def fit(self, X, y=None):
        return self

    def transform(self, X):
        return [rapikan_spasi(t) for t in X]


def stilometri_satu(teks):
    teks = str(teks)
    kata = _RE_KATA.findall(teks)
    n = max(len(kata), 1)
    kecil = [k.lower() for k in kata]
    pk = np.array([len(k) for k in kata]) if kata else np.array([0])
    kal = [k.strip() for k in _RE_KALIMAT.findall(teks) if k.strip()]
    pkal = np.array([len(_RE_KATA.findall(k)) for k in kal]) if kal else np.array([0])
    mean_kal = pkal.mean()
    uniq, cnt = np.unique(kecil, return_counts=True) if kecil else (np.array([]), np.array([]))
    huruf = sum(c.isalpha() for c in teks) or 1
    return [
        len(kata), pk.mean(), pk.std(),
        mean_kal, pkal.std(), pkal.std() / (mean_kal + 1e-6),
        len(uniq) / n, (cnt == 1).sum() / n,
        teks.count(",") / n, teks.count("?") / n, teks.count("!") / n,
        sum(c.isupper() for c in teks) / huruf,
        sum(c.isdigit() for c in teks) / huruf,
        (teks.count('"') + teks.count("“")) / n,
        sum(k in _PRONOUN_1 for k in kecil) / n,
        sum(k in _TRANSISI for k in kecil) / n,
        sum("'" in k for k in kata) / n,
        sum(1 for k in kal if k[0].islower()) / max(len(kal), 1),
    ]


class StilometriCepat(BaseEstimator, TransformerMixin):
    """Fitur stilometri ringan (tanpa spaCy) supaya prediksi tetap cepat."""

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        return np.array([stilometri_satu(t) for t in X], dtype=np.float32)

    def get_feature_names_out(self, input_features=None):
        return np.array(NAMA_FITUR)

