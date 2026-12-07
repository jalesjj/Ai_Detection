import axios from 'axios'
import HasilDeteksi from '../../HasilDeteksi/HasilDeteksi.vue'
import FiturStilometri from '../../FiturStilometri/FiturStilometri.vue'

export default {
  name: 'HomeView',
  components: { HasilDeteksi, FiturStilometri },
  data() {
    return {
      mode: 'teks',
      inputText: '',
      result: null,
      loading: false,
      error: null,
    }
  },
  methods: {
    async predict() {
      this.loading = true
      this.result = null
      this.error = null
      try {
        const res = await axios.post('http://localhost:8000/api/predict', {
          text: this.inputText
        })
        this.result = res.data
      } catch {
        this.error = 'Gagal menghubungi server. Pastikan backend sudah berjalan.'
      } finally {
        this.loading = false
      }
    },
    async handleFile(e) {
  const file = e.target.files[0]
  if (!file) return

  // Kalau .txt, baca langsung
  if (file.name.endsWith('.txt')) {
    const reader = new FileReader()
    reader.onload = (ev) => { this.inputText = ev.target.result }
    reader.readAsText(file)
    return
  }

  // Kalau .pdf, kirim ke backend untuk diekstrak
  if (file.name.endsWith('.pdf')) {
    this.loading = true
    this.error = null
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await axios.post('http://localhost:8000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      this.inputText = res.data.text
    } catch {
      this.error = 'Gagal membaca file PDF. Coba lagi.'
    } finally {
      this.loading = false
    }
  }
}
  }
}