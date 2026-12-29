import axios from 'axios'
import HasilDeteksi from '../HasilDeteksi/HasilDeteksi.vue'
import FiturStilometri from '../FiturStilometri/FiturStilometri.vue'
import ExportButton from '../ExportButton/ExportButton.vue'
import { authHeaders } from '../../utils/auth'

export default {
  name: 'EssayDetector',
  components: { HasilDeteksi, FiturStilometri, ExportButton },
  data() {
    return {
      mode: 'teks',
      inputText: '',
      uploadedFiles: [],
      isDragging: false,
      results: [],
      loading: false,
      error: null,
    }
  },
  computed: {
    validExportEntries() {
      return this.results
        .filter((item) => item.result && !item.error)
        .map((item) => this.buildExportEntry(item))
    },
  },
  methods: {
    buildExportEntry(item) {
      const r = item.result || {}
      return {
        fileName: item.fileName || null,
        text: item.text || '',
        label: r.label || '-',
        confidence: r.confidence ?? '-',
        probHuman: r.detail ? r.detail.prob_human : '-',
        probAi: r.detail ? r.detail.prob_ai : '-',
        fitur: r.fitur || null,
        modelVersion: r.model_version || '',
        createdAt: item.createdAt || new Date().toISOString(),
      }
    },
    readTxtFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (ev) => resolve(ev.target.result)
        reader.onerror = () => reject(new Error('Failed to read .txt file'))
        reader.readAsText(file)
      })
    },
    async extractFileText(file) {
      if (file.name.toLowerCase().endsWith('.txt')) {
        return { text: await this.readTxtFile(file), pdf_path: null }
      }
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const formData = new FormData()
        formData.append('file', file)
        const res = await axios.post('http://localhost:8000/api/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        return { text: res.data.text, pdf_path: res.data.pdf_path || null }
      }
      throw new Error('Unsupported file format')
    },
    async predict() {
      this.loading = true
      this.results = []
      this.error = null
      try {
        if (this.mode === 'teks') {
          const res = await axios.post(
            'http://localhost:8000/api/predict',
            { text: this.inputText },
            { headers: authHeaders() }
          )
          this.results = [{
            fileName: null,
            text: this.inputText,
            result: res.data,
            error: null,
            createdAt: new Date().toISOString(),
          }]
        } else {
          const batchResults = []
          const batchId = this.uploadedFiles.length > 1
            ? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
            : null
          for (const file of this.uploadedFiles) {
            try {
              const { text, pdf_path } = await this.extractFileText(file)
              const res = await axios.post(
                'http://localhost:8000/api/predict',
                { text, file_name: file.name, pdf_path, batch_id: batchId },
                { headers: authHeaders() }
              )
              batchResults.push({
                fileName: file.name,
                text,
                result: res.data,
                error: null,
                createdAt: new Date().toISOString(),
              })
            } catch {
              batchResults.push({
                fileName: file.name,
                text: '',
                result: null,
                error: `Gagal menganalisis file "${file.name}". Pastikan backend berjalan dan file valid.`,
              })
            }
          }
          this.results = batchResults
        }
      } catch {
        this.error = 'Gagal menghubungi server. Pastikan backend sudah berjalan.'
      } finally {
        this.loading = false
      }
    },
    addFiles(fileList) {
      const validFiles = Array.from(fileList).filter((file) => {
        const lower = file.name.toLowerCase()
        return lower.endsWith('.txt') || lower.endsWith('.pdf')
      })
      for (const file of validFiles) {
        const exists = this.uploadedFiles.some(
          (f) => f.name === file.name && f.size === file.size
        )
        if (!exists) {
          this.uploadedFiles.push(file)
        }
      }
    },
    handleFile(e) {
      if (e.target.files && e.target.files.length) {
        this.addFiles(e.target.files)
      }
      e.target.value = ''
    },
    handleDrop(e) {
      this.isDragging = false
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        this.addFiles(e.dataTransfer.files)
      }
    },
    removeFile(index) {
      this.uploadedFiles.splice(index, 1)
    },
  }
}
