import os
import sys
import joblib
import numpy as np

MODEL_VERSION = "v3"
MODEL_NAME = "Stilometri"
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "stilometri_v3")
MODEL_PATH = "models/stilometri_v3/detektor_teks_ai.pkl"
META_PATH = "models/stilometri_v3/detektor_meta_perplexity.pkl"

if MODEL_DIR not in sys.path:
    sys.path.insert(0, MODEL_DIR)

from fitur_teks_ai import NAMA_FITUR, stilometri_satu  # noqa: E402

paket = joblib.load(os.path.join(MODEL_DIR, "detektor_teks_ai.pkl"))
meta_paket = joblib.load(os.path.join(MODEL_DIR, "detektor_meta_perplexity.pkl"))

THRESHOLD = float(meta_paket.get("threshold", paket.get("threshold", 0.60)))
NAMA_LM = meta_paket.get("nama_lm", "distilgpt2")
NAMA_PPL = meta_paket.get(
    "fitur_ppl",
    ["log_perplexity", "perplexity", "std_logprob", "burstiness_ppl", "p90_surprisal"],
)

_metrik = paket.get("metrik_test") or {}
_acc_val = _metrik.get("Akurasi") or _metrik.get("accuracy")
ACCURACY = f"{float(_acc_val) * 100:.2f}%" if _acc_val is not None else "95.90%"

_tok = None
_lm = None
_device = "cpu"
_ppl_init_failed = False


def _load_lm():
    global _tok, _lm, _device, _ppl_init_failed
    if _tok is not None and _lm is not None:
        return True
    if _ppl_init_failed:
        return False
    try:
        import torch
        from transformers import AutoTokenizer, AutoModelForCausalLM

        _device = "cuda" if torch.cuda.is_available() else "cpu"
        _tok = AutoTokenizer.from_pretrained(NAMA_LM)
        _lm = AutoModelForCausalLM.from_pretrained(NAMA_LM).to(_device).eval()
        _tok.pad_token = _tok.eos_token
        return True
    except Exception as e:
        print(f"[stilometri_v3] Perplexity LM gagal dimuat ({NAMA_LM}): {e}")
        _ppl_init_failed = True
        return False


def _fitur_perplexity(daftar_teks, max_len=256):
    import torch

    with torch.no_grad():
        enc = _tok(
            list(daftar_teks),
            return_tensors="pt",
            truncation=True,
            max_length=max_len,
            padding=True,
        ).to(_device)
        logit = _lm(**enc).logits[:, :-1]
        target = enc["input_ids"][:, 1:]
        mask = enc["attention_mask"][:, 1:].float()
        lp = torch.log_softmax(logit.float(), -1).gather(-1, target.unsqueeze(-1)).squeeze(-1)
        keluar = []
        for j in range(lp.shape[0]):
            v = lp[j][mask[j] > 0].cpu().numpy()
            if len(v) < 2:
                v = np.array([0.0, 0.0])
            blok = [b.mean() for b in np.array_split(v, max(1, len(v) // 20))]
            keluar.append([-v.mean(), np.exp(-v.mean()), v.std(), np.std(blok), np.percentile(-v, 90)])
        return np.array(keluar, dtype=np.float32)


def _meta_input(proba_tfidf, ppl):
    p = np.clip(proba_tfidf, 1e-6, 1 - 1e-6)
    return np.column_stack([np.log(p / (1 - p)), ppl])


def get_info():
    return {
        "version": MODEL_VERSION,
        "name": f"{MODEL_NAME} ({MODEL_VERSION} + Perplexity)",
        "accuracy": ACCURACY,
        "model_file": f"{MODEL_PATH} + {META_PATH}",
        "features_count": len(NAMA_FITUR) + len(NAMA_PPL),
        "threshold": THRESHOLD,
    }


def predict(teks_bersih: str):
    p_utama = paket["pipeline"].predict_proba([teks_bersih])[:, 1]

    fitur_stilo = {
        nama: round(float(val), 4)
        for nama, val in zip(NAMA_FITUR, stilometri_satu(teks_bersih))
    }

    if _load_lm():
        ppl = _fitur_perplexity([teks_bersih])
        proba = meta_paket["meta"].predict_proba(_meta_input(p_utama, ppl))[0]
        for nama, val in zip(NAMA_PPL, ppl[0]):
            fitur_stilo[nama] = round(float(val), 4)
    else:
        skor_fallback = float(p_utama[0])
        proba = np.array([1.0 - skor_fallback, skor_fallback])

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
        "fitur": fitur_stilo,
        "model_version": MODEL_VERSION,
        "model_accuracy": ACCURACY,
    }
