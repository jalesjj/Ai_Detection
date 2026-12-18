import axios from 'axios'
import { authHeaders } from '../../../utils/auth'

export default {
  name: 'RiwayatView',
  data() {
    return {
      items: [],
      expandedIds: {},
      loading: false,
      error: null,
    }
  },
  computed: {
    groupedItems() {
      const groups = []
      const batchMap = {}
      for (const item of this.items) {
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
