import nltk
import numpy as np
import textstat
from collections import Counter
from nltk.corpus import stopwords
from nltk.tokenize import sent_tokenize
import spacy

nltk.download('punkt', quiet=True)
nltk.download('punkt_tab', quiet=True)
nltk.download('averaged_perceptron_tagger', quiet=True)
nltk.download('averaged_perceptron_tagger_eng', quiet=True)
nltk.download('stopwords', quiet=True)

nlp = spacy.load("en_core_web_sm")

VOICED     = set('bvdgzjmnlrwy')
VOICELESS  = set('pftksʃhx')
VOWELS     = set('aeiou')

STOP_WORDS = set(stopwords.words('english'))
CONTRACTIONS = {"n't", "'re", "'ve", "'ll", "'d", "'m", "'s"}
CONTRACTIONS_FULL = {
    "dont", "doesnt", "didnt", "cant", "couldnt", "wouldnt", "shouldnt",
    "wont", "isnt", "arent", "wasnt", "werent", "hasnt", "havent", "hadnt",
    "im", "ive", "ill", "id", "youre", "youve", "youll", "youd",
    "hes", "shes", "its", "were", "theyre", "theyve", "theyll", "theyd"
}


def fonologis(text):
    text_lower = text.lower()
    huruf = [c for c in text_lower if c.isalpha()]
    if len(huruf) == 0:
        return 0.0, 0.0, 0.0
    voiced_ratio    = sum(1 for c in huruf if c in VOICED)    / len(huruf)
    voiceless_ratio = sum(1 for c in huruf if c in VOICELESS) / len(huruf)
    vowel_ratio     = sum(1 for c in huruf if c in VOWELS)    / len(huruf)
    return voiced_ratio, voiceless_ratio, vowel_ratio


def morfologis(text):
    tokens = nltk.word_tokenize(text)
    tagged = nltk.pos_tag(tokens)
    words  = [(w, t) for w, t in tagged if w.isalpha()]
    total  = len(words)
    if total == 0:
        return 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0
    noun_ratio   = sum(1 for _, t in words if t.startswith('NN'))                / total
    pron_ratio   = sum(1 for _, t in words if t.startswith('PRP') or t == 'WP') / total
    verb_ratio   = sum(1 for _, t in words if t.startswith('VB'))               / total
    aux_ratio    = sum(1 for _, t in words if t == 'MD')                        / total
    prep_ratio   = sum(1 for _, t in words if t == 'IN')                        / total
    conj_ratio   = sum(1 for _, t in words if t == 'CC')                        / total
    adverb_ratio = sum(1 for _, t in words if t.startswith('RB'))               / total
    return noun_ratio, pron_ratio, verb_ratio, aux_ratio, prep_ratio, conj_ratio, adverb_ratio


def sintaktis(text):
    doc      = nlp(text[:5000])
    adj_mod  = sum(1 for t in doc if t.dep_ == 'amod')
    dir_obj  = sum(1 for t in doc if t.dep_ == 'dobj')
    conj_use = sum(1 for t in doc if t.dep_ == 'conj')
    prep_obj = sum(1 for t in doc if t.dep_ == 'pobj')
    prep_use = sum(1 for t in doc if t.dep_ == 'prep')
    return adj_mod, dir_obj, conj_use, prep_obj, prep_use


def leksikal(text):
    tokens = nltk.word_tokenize(text)
    words  = [w for w in tokens if w.isalpha()]
    if len(words) == 0:
        return 0.0, 0.0, 0.0, 0.0, 0.0
    difficult_ratio   = textstat.difficult_words(text) / max(len(words), 1)
    content_words     = [w for w in words if w.lower() not in STOP_WORDS]
    function_words    = [w for w in words if w.lower() in STOP_WORDS]
    cf_ratio          = len(content_words) / max(len(function_words), 1)
    avg_word_len      = np.mean([len(w) for w in words])
    ttr               = len(set(w.lower() for w in words)) / len(words)
    contraction_ratio = (
        sum(1 for t in tokens if t.lower() in CONTRACTIONS) +
        sum(1 for w in words  if w.lower() in CONTRACTIONS_FULL)
    ) / len(words)
    return difficult_ratio, cf_ratio, avg_word_len, ttr, contraction_ratio


def keterbacaan(text):
    tokens = nltk.word_tokenize(text.lower())
    words  = [w for w in tokens if w.isalpha()]
    if len(words) == 0:
        return 0.0, 0.0, 0.0, 0.0
    sentences    = sent_tokenize(text)
    avg_sent_len = len(words) / max(len(sentences), 1)
    flesch       = textstat.flesch_reading_ease(text)
    freq         = Counter(words)
    hapax        = sum(1 for w, c in freq.items() if c == 1) / max(len(set(words)), 1)
    gunning_fog  = textstat.gunning_fog(text)
    return avg_sent_len, flesch, hapax, gunning_fog


def ekstrak_semua_fitur(text: str) -> dict:
    try:
        f1, f2, f3                   = fonologis(text)
        f4, f5, f6, f7, f8, f9, f10 = morfologis(text)
        f11, f12, f13, f14, f15      = sintaktis(text)
        f16, f17, f18, f19, f20      = leksikal(text)
        f21, f22, f23, f24           = keterbacaan(text)
        return {
            'voiced_ratio'        : f1,
            'voiceless_ratio'     : f2,
            'vowel_ratio'         : f3,
            'noun_ratio'          : f4,
            'pronoun_ratio'       : f5,
            'verb_ratio'          : f6,
            'aux_verb_ratio'      : f7,
            'prep_ratio'          : f8,
            'conj_ratio'          : f9,
            'adverb_ratio'        : f10,
            'adj_modifier'        : f11,
            'direct_obj'          : f12,
            'conj_usage'          : f13,
            'prep_obj'            : f14,
            'prep_usage'          : f15,
            'difficult_ratio'     : f16,
            'content_func_ratio'  : f17,
            'avg_word_len'        : f18,
            'lexical_richness'    : f19,
            'contraction_count'   : f20,
            'avg_sentence_length' : f21,
            'flesch_reading_ease' : f22,
            'hapax_legomenon_rate': f23,
            'gunning_fog'         : f24,
        }
    except Exception as e:
        print(f"ERROR ekstraksi fitur: {e}")
        return {k: 0.0 for k in [
            'voiced_ratio','voiceless_ratio','vowel_ratio',
            'noun_ratio','pronoun_ratio','verb_ratio','aux_verb_ratio',
            'prep_ratio','conj_ratio','adverb_ratio',
            'adj_modifier','direct_obj','conj_usage','prep_obj','prep_usage',
            'difficult_ratio','content_func_ratio','avg_word_len','lexical_richness','contraction_count',
            'avg_sentence_length','flesch_reading_ease','hapax_legomenon_rate','gunning_fog'
        ]}