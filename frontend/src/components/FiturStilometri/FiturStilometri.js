

const FITUR_V1 = [
  { key: 'lexical_richness',     label: 'Vocabulary Variety',  ket: 'Percentage of unique words' },
  { key: 'hapax_legomenon_rate', label: 'Unique Words',        ket: 'Words that appear only once' },
  { key: 'avg_sentence_length',  label: 'Sentence Length',     ket: 'Average words per sentence' },
  { key: 'flesch_reading_ease',  label: 'Readability',         ket: 'Higher means easier to understand' },
  { key: 'gunning_fog',          label: 'Complexity Level',    ket: 'Estimated reading difficulty' },
  { key: 'difficult_ratio',      label: 'Difficult Words',     ket: 'Proportion of rare/complex words' },
  { key: 'avg_word_len',         label: 'Word Length',         ket: 'Average characters per word' },
  { key: 'noun_ratio',           label: 'Nouns',               ket: 'Proportion of nouns in text' },
  { key: 'verb_ratio',           label: 'Verbs',               ket: 'Proportion of verbs in text' },
  { key: 'adj_modifier',         label: 'Adjectives',          ket: 'Number of descriptive modifiers' },
  { key: 'content_func_ratio',   label: 'Information Density', ket: 'Content words vs function words' },
  { key: 'voiced_ratio',         label: 'Sound Pattern',       ket: 'Proportion of voiced consonants' },
]

const FITUR_V2 = [
  { key: 'lexical_richness',         label: 'Vocabulary Variety',  ket: 'Percentage of unique words' },
  { key: 'hapax_legomenon_rate',     label: 'Unique Words',        ket: 'Words that appear only once' },
  { key: 'avg_sentence_length',      label: 'Sentence Length',     ket: 'Average words per sentence' },
  { key: 'sent_len_std',             label: 'Sentence Variation',  ket: 'Humans vary sentence length more' },
  { key: 'flesch_reading_ease',      label: 'Readability',         ket: 'Higher means easier to understand' },
  { key: 'gunning_fog',              label: 'Complexity Level',    ket: 'Estimated reading difficulty' },
  { key: 'difficult_ratio',          label: 'Difficult Words',     ket: 'Proportion of rare/complex words' },
  { key: 'avg_word_len',             label: 'Word Length',         ket: 'Average characters per word' },
  { key: 'noun_ratio',               label: 'Nouns',               ket: 'Proportion of nouns in text' },
  { key: 'verb_ratio',               label: 'Verbs',               ket: 'Proportion of verbs in text' },
  { key: 'adj_modifier_per100',      label: 'Adjectives',          ket: 'Descriptive modifiers per 100 words' },
  { key: 'content_func_ratio',       label: 'Information Density', ket: 'Content words vs function words' },
  { key: 'contraction_ratio_per100', label: 'Contractions',        ket: 'Informal contractions per 100 words' },
  { key: 'bigram_rep_rate',          label: 'Phrase Repetition',   ket: 'Repeated 2-word phrases' },
  { key: 'typo_rate',                label: 'Typo / Rare Terms',   ket: 'Unrecognized or informal spellings' },
  { key: 'voiced_ratio',             label: 'Sound Pattern',       ket: 'Proportion of voiced consonants' },
]

const FITUR_V3 = [
  { key: 'perplexity',           label: 'Text Predictability',  ket: 'Lower perplexity is more AI-like' },
  { key: 'burstiness_ppl',       label: 'Predictability Rhythm', ket: 'Variation in predictability across text' },
  { key: 'p90_surprisal',        label: 'Peak Surprisal',       ket: 'Unexpected word choices (higher = human)' },
  { key: 'burstiness_kalimat',   label: 'Sentence Burstiness',  ket: 'AI tends to write uniform sentences' },
  { key: 'ttr',                  label: 'Vocabulary Variety',   ket: 'Ratio of unique words to total words' },
  { key: 'hapax_rate',           label: 'Unique Words',         ket: 'Words appearing only once' },
  { key: 'rata_panjang_kalimat', label: 'Sentence Length',      ket: 'Average words per sentence' },
  { key: 'rata_panjang_kata',    label: 'Word Length',          ket: 'Average characters per word' },
  { key: 'rasio_kata_transisi',  label: 'AI Transition Words',  ket: 'Formal connectors (furthermore, moreover)' },
  { key: 'rasio_pronoun_1',      label: 'Personal Pronouns',    ket: 'First-person style (I, we, my)' },
  { key: 'rasio_kontraksi',      label: 'Contractions',         ket: 'Informal contractions (don\'t, it\'s)' },
  { key: 'rasio_koma',           label: 'Comma Frequency',      ket: 'Comma usage per word' },
]

export default {
  name: 'FiturStilometri',
  props: {
    fitur: Object,
    modelVersion: {
      type: String,
      default: '',
    },
  },
  computed: {
    daftarFitur() {
      if (!this.fitur) return []
      const ver = (this.modelVersion || '').toLowerCase()
      let list = FITUR_V1
      if (ver === 'v3' || 'ttr' in this.fitur || 'rata_panjang_kalimat' in this.fitur) {
        list = FITUR_V3
      } else if (ver === 'v2' || 'windowed_ttr' in this.fitur || 'adj_modifier_per100' in this.fitur) {
        list = FITUR_V2
      }
      return list.filter((item) => {
        const val = this.fitur[item.key]
        return val !== undefined && val !== null && !Number.isNaN(parseFloat(val))
      })
    },
  },
  methods: {
    formatTeks(key, val) {
      if (val === undefined || val === null) return '-'
      const n = parseFloat(val)
      if (Number.isNaN(n)) return '-'
      switch (key) {
        // v1 & v2
        case 'lexical_richness':
        case 'ttr':
          return n >= 0.55 ? 'Very Diverse' : n >= 0.4 ? 'Moderately Diverse' : 'Repetitive'
        case 'hapax_legomenon_rate':
        case 'hapax_rate':
          return n >= 0.6 ? 'Many Unique Words' : n >= 0.4 ? 'Moderately Unique' : 'Often Repeated'
        case 'avg_sentence_length':
        case 'rata_panjang_kalimat':
          return n >= 20 ? 'Long Sentences' : n >= 12 ? 'Medium Sentences' : 'Short Sentences'
        case 'flesch_reading_ease':
          return n >= 60 ? 'Easy to Read' : n >= 40 ? 'Moderately Complex' : 'Hard to Read'
        case 'gunning_fog':
          return n >= 14 ? 'Very Academic' : n >= 10 ? 'Intermediate' : 'Light Language'
        case 'difficult_ratio':
          return n >= 0.2 ? 'Many Complex Words' : n >= 0.1 ? 'Moderately Simple' : 'Everyday Words'
        case 'avg_word_len':
        case 'rata_panjang_kata':
          return n >= 5.5 ? 'Long Words' : n >= 4.5 ? 'Medium Words' : 'Short Words'
        case 'noun_ratio':
          return n >= 0.3 ? 'Noun-Heavy' : 'Balanced'
        case 'verb_ratio':
          return n >= 0.2 ? 'Action-Oriented' : 'Descriptive'
        case 'adj_modifier':
          return n >= 15 ? 'Very Descriptive' : n >= 5 ? 'Moderately Descriptive' : 'Minimal Adjectives'
        case 'adj_modifier_per100':
          return n >= 8 ? 'Very Descriptive' : n >= 4 ? 'Moderately Descriptive' : 'Minimal Adjectives'
        case 'content_func_ratio':
          return n >= 1.2 ? 'Information-Dense' : 'Connector-Heavy'
        case 'voiced_ratio':
          return n >= 0.6 ? 'Voiced-Dominant' : 'Balanced Sound'

        // v2 human-imperfection features
        case 'sent_len_std':
          return n >= 8 ? 'High Variation' : n >= 4 ? 'Moderate Variation' : 'Uniform Length'
        case 'contraction_ratio_per100':
          return n >= 1.5 ? 'Casual / Personal' : n >= 0.3 ? 'Some Contractions' : 'Formal / None'
        case 'bigram_rep_rate':
          return n >= 0.15 ? 'High Repetition' : n >= 0.06 ? 'Moderate Repetition' : 'Low Repetition'
        case 'typo_rate':
          return n >= 0.05 ? 'Notable Imperfections' : n >= 0.01 ? 'Slight Imperfections' : 'Very Clean'

        // v3 stilometri + perplexity features
        case 'perplexity':
          return n >= 50 ? 'Unpredictable (Human)' : n >= 20 ? 'Moderate' : 'Very Smooth (AI-like)'
        case 'burstiness_ppl':
          return n >= 0.6 ? 'Dynamic Rhythm' : n >= 0.3 ? 'Moderate Rhythm' : 'Flat Rhythm'
        case 'p90_surprisal':
          return n >= 6.5 ? 'High Surprisal' : n >= 4.5 ? 'Moderate Surprisal' : 'Low Surprisal'
        case 'burstiness_kalimat':
          return n >= 0.5 ? 'Varied Rhythm' : n >= 0.3 ? 'Moderate Rhythm' : 'Uniform Rhythm'
        case 'rasio_kata_transisi':
          return n >= 0.015 ? 'Frequent AI Connectors' : n >= 0.005 ? 'Some Connectors' : 'Minimal Connectors'
        case 'rasio_pronoun_1':
          return n >= 0.03 ? 'Personal Tone' : n >= 0.01 ? 'Slightly Personal' : 'Impersonal Tone'
        case 'rasio_kontraksi':
          return n >= 0.015 ? 'Casual / Personal' : n >= 0.003 ? 'Some Contractions' : 'Formal / None'
        case 'rasio_koma':
          return n >= 0.08 ? 'Comma-Heavy' : n >= 0.04 ? 'Balanced Commas' : 'Minimal Commas'

        default:
          return '-'
      }
    },
  },
}