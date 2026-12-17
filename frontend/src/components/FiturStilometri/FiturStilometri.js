

export default {
  name: 'FiturStilometri',
  props: { fitur: Object },
  data() {
    return {
      daftarFitur: [
        { key: 'lexical_richness',      label: 'Vocabulary Variety',     format: 'percent', ket: 'Percentage of unique words' },
        { key: 'hapax_legomenon_rate',  label: 'Unique Words',           format: 'percent', ket: 'Words that appear only once' },
        { key: 'avg_sentence_length',   label: 'Sentence Length',        format: 'kata',    ket: 'Average words per sentence' },
        { key: 'flesch_reading_ease',   label: 'Readability',            format: 'skor',    ket: 'Higher means easier to understand' },
        { key: 'gunning_fog',           label: 'Complexity Level',       format: 'skor',    ket: 'Estimated reading difficulty' },
        { key: 'difficult_ratio',       label: 'Difficult Words',        format: 'percent', ket: 'Proportion of rare/complex words' },
        { key: 'avg_word_len',          label: 'Word Length',            format: 'huruf',   ket: 'Average characters per word' },
        { key: 'noun_ratio',            label: 'Nouns',                  format: 'percent', ket: 'Proportion of nouns in text' },
        { key: 'verb_ratio',            label: 'Verbs',                  format: 'percent', ket: 'Proportion of verbs in text' },
        { key: 'adj_modifier',          label: 'Adjectives',             format: 'angka',   ket: 'Number of descriptive modifiers' },
        { key: 'content_func_ratio',    label: 'Information Density',    format: 'angka',   ket: 'Content words vs function words' },
        { key: 'voiced_ratio',          label: 'Sound Pattern',          format: 'percent', ket: 'Proportion of voiced consonants' },
      ]
    }
  },
  methods: {
    formatTeks(key, val) {
      if (val === undefined || val === null) return '-'
      const n = parseFloat(val)
      switch (key) {
        case 'lexical_richness':
          return n >= 0.55 ? 'Very Diverse' : n >= 0.4 ? 'Moderately Diverse' : 'Repetitive'
        case 'hapax_legomenon_rate':
          return n >= 0.6 ? 'Many Unique Words' : n >= 0.4 ? 'Moderately Unique' : 'Often Repeated'
        case 'avg_sentence_length':
          return n >= 20 ? 'Long Sentences' : n >= 12 ? 'Medium Sentences' : 'Short Sentences'
        case 'flesch_reading_ease':
          return n >= 60 ? 'Easy to Read' : n >= 40 ? 'Moderately Complex' : 'Hard to Read'
        case 'gunning_fog':
          return n >= 14 ? 'Very Academic' : n >= 10 ? 'Intermediate' : 'Light Language'
        case 'difficult_ratio':
          return n >= 0.2 ? 'Many Complex Words' : n >= 0.1 ? 'Moderately Simple' : 'Everyday Words'
        case 'avg_word_len':
          return n >= 5.5 ? 'Long Words' : n >= 4.5 ? 'Medium Words' : 'Short Words'
        case 'noun_ratio':
          return n >= 0.3 ? 'Noun-Heavy' : 'Balanced'
        case 'verb_ratio':
          return n >= 0.2 ? 'Action-Oriented' : 'Descriptive'
        case 'adj_modifier':
          return n >= 15 ? 'Very Descriptive' : n >= 5 ? 'Moderately Descriptive' : 'Minimal Adjectives'
        case 'content_func_ratio':
          return n >= 1.2 ? 'Information-Dense' : 'Connector-Heavy'
        case 'voiced_ratio':
          return n >= 0.6 ? 'Voiced-Dominant' : 'Balanced Sound'
        default:
          return '-'
      }
    }
  }
}