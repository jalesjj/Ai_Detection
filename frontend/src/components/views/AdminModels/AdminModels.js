import axios from 'axios'
import { authHeaders } from '../../../utils/auth'

export default {
  name: 'AdminModelsView',
  data() {
    return {
      models: [],
      loading: false,
      switching: false,
      error: null,
      statusMessage: '',
    }
  },
  async mounted() {
    await this.fetchModels()
  },
  methods: {
    async fetchModels() {
      this.loading = true
      this.error = null
      try {
        const res = await axios.get('http://localhost:8000/api/admin/models', {
          headers: authHeaders(),
        })
        this.models = res.data
      } catch {
        this.error = 'Gagal memuat daftar model. Pastikan Anda login sebagai Admin.'
      } finally {
        this.loading = false
      }
    },
    async selectVersion(version) {
      this.switching = true
      this.statusMessage = ''
      try {
        const res = await axios.post(
          'http://localhost:8000/api/admin/models/select',
          { version },
          { headers: authHeaders() }
        )
        this.statusMessage = res.data.message || `Model berhasil diganti ke ${version}`
        await this.fetchModels()
      } catch (err) {
        this.error = err.response?.data?.detail || 'Gagal mengganti versi model.'
      } finally {
        this.switching = false
      }
    },
  },
}
