export default {
  name: 'FiturStilometri',
  props: { fitur: Object },
  data() {
    return {
      daftarFitur: [
        { key: 'lexical_richness',      label: 'Variasi Kosakata',       format: 'percent', ket: 'Persentase kata yang berbeda' },
        { key: 'hapax_legomenon_rate',  label: 'Kata Unik',              format: 'percent', ket: 'Kata yang hanya muncul sekali' },
        { key: 'avg_sentence_length',   label: 'Panjang Kalimat',        format: 'kata',    ket: 'Rata-rata kata per kalimat' },
        { key: 'flesch_reading_ease',   label: 'Kemudahan Dibaca',       format: 'skor',    ket: 'Semakin tinggi, semakin mudah dipahami' },
        { key: 'gunning_fog',           label: 'Tingkat Kerumitan',      format: 'skor',    ket: 'Perkiraan tingkat kesulitan bacaan' },
        { key: 'difficult_ratio',       label: 'Kata Sulit',             format: 'percent', ket: 'Proporsi kata yang jarang/kompleks' },
        { key: 'avg_word_len',          label: 'Panjang Kata',           format: 'huruf',   ket: 'Rata-rata huruf per kata' },
        { key: 'noun_ratio',            label: 'Kata Benda',             format: 'percent', ket: 'Proporsi kata benda dalam teks' },
        { key: 'verb_ratio',            label: 'Kata Kerja',             format: 'percent', ket: 'Proporsi kata kerja dalam teks' },
        { key: 'adj_modifier',          label: 'Kata Sifat',             format: 'angka',   ket: 'Jumlah kata penjelas/sifat' },
        { key: 'content_func_ratio',    label: 'Kepadatan Makna',        format: 'angka',   ket: 'Perbandingan kata inti vs kata hubung' },
        { key: 'voiced_ratio',          label: 'Pola Bunyi Huruf',       format: 'percent', ket: 'Proporsi konsonan bersuara' },
      ]
    }
  },
  methods: {
    formatNilai(val, format) {
      if (val === undefined || val === null) return '-'
      const num = parseFloat(val)
      if (format === 'percent') return `${(num * 100).toFixed(1)}%`
      if (format === 'kata') return `${num.toFixed(1)} kata`
      if (format === 'huruf') return `${num.toFixed(1)} huruf`
      if (format === 'skor') return num.toFixed(1)
      if (Number.isInteger(val)) return val
      return num.toFixed(2)
    }
  }
}