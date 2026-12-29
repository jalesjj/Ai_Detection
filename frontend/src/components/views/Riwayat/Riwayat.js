import axios from 'axios'
import { authHeaders } from '../../../utils/auth'
import ExportButton from '../../ExportButton/ExportButton.vue'

export default {
  name: 'RiwayatView',
  components: { ExportButton },
  data() {
    return {
      items: [],
      expandedIds: {},
      searchQuery: '',
      labelFilter: 'All',
      loading: false,
      error: null,
    }
  },
  computed: {
    filteredItems() {
      const q = this.searchQuery.trim().toLowerCase()
      return this.items.filter((item) => {
        const matchLabel = this.labelFilter === 'All' || item.label === this.labelFilter
        const matchQuery =
          !q ||
          (item.file_name && item.file_name.toLowerCase().includes(q)) ||
          (item.text_preview && item.text_preview.toLowerCase().includes(q))
        return matchLabel && matchQuery
      })
    },
    groupedItems() {
      const groups = []
      const batchMap = {}
      for (const item of this.filteredItems) {
        if (item.batch_id) {
          if (!batchMap[item.batch_id]) {
            const group = {
              key: `batch-${item.batch_id}`,
              created_at: item.created_at,
              items: [],
            }
            batchMap[item.batch_id] = group
            groups.push(group)
          }
          batchMap[item.batch_id].items.push(item)
        } else {
          groups.push({
            key: `single-${item.id}`,
            created_at: item.created_at,
            items: [item],
          })
        }
      }
      return groups
    },
  },
  async mounted() {
    this.loading = true
    try {
      const res = await axios.get('http://localhost:8000/api/riwayat', {
        headers: authHeaders(),
      })
      this.items = res.data
    } catch {
      this.error = 'Gagal memuat riwayat. Pastikan Anda sudah login.'
    } finally {
      this.loading = false
    }
  },
  methods: {
    toggleExpand(id) {
      this.expandedIds[id] = !this.expandedIds[id]
    },
    buildGroupExportEntries(group) {
      return (group.items || []).map((item) => ({
        fileName: item.file_name || null,
        text: item.text_preview || '',
        label: item.label || '-',
        confidence: item.confidence ?? '-',
        probHuman: item.prob_human ?? '-',
        probAi: item.prob_ai ?? '-',
        fitur: item.fitur || null,
        modelVersion: item.model_version || '',
        createdAt: item.created_at || group.created_at,
      }))
    },
    async openPdf(id) {
      try {
        const res = await axios.get(`http://localhost:8000/api/riwayat/${id}/pdf`, {
          headers: authHeaders(),
          responseType: 'blob',
        })
        const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
        window.open(url, '_blank')
      } catch {
        alert('Gagal membuka file PDF.')
      }
    },
    async deleteItem(id) {
      if (!confirm('Hapus riwayat ini?')) return
      try {
        await axios.delete(`http://localhost:8000/api/riwayat/${id}`, {
          headers: authHeaders(),
        })
        this.items = this.items.filter((item) => item.id !== id)
      } catch {
        alert('Gagal menghapus riwayat.')
      }
    },
    formatDate(iso) {
      if (!iso) return ''
      return new Date(iso).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    },
  },
}
