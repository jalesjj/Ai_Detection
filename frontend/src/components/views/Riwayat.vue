<template>
  <div>
    <div class="page-header">
      <h1>Detection History</h1>
    </div>

    <div class="filter-bar">
      <div class="search-wrap">
        <i class="bi bi-search"></i>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama file atau teks..."
          class="search-input"
        />
      </div>
      <div class="filter-tabs">
        <button
          v-for="opt in ['All', 'AI-Generated', 'Human-Written']"
          :key="opt"
          :class="['filter-tab', { active: labelFilter === opt }]"
          @click="labelFilter = opt"
        >
          {{ opt === 'All' ? 'Semua' : opt }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="card">Loading history...</div>
    <div v-else-if="error" class="error-box">{{ error }}</div>
    <div v-else-if="items.length === 0" class="card">No detection history yet.</div>
    <div v-else-if="groupedItems.length === 0" class="card">Tidak ada riwayat yang cocok dengan filter.</div>

    <div v-else class="history-list">
      <div v-for="group in groupedItems" :key="group.key" class="card history-card">
        <div
          v-for="(item, idx) in group.items"
          :key="item.id"
          :class="['history-entry', { 'history-entry-divider': idx > 0 }]"
        >
          <div class="history-top">
            <div class="history-meta">
              <span v-if="item.file_name" class="history-file">
                <i :class="item.file_name.toLowerCase().endsWith('.pdf') ? 'bi bi-file-earmark-pdf-fill pdf-icon' : 'bi bi-file-earmark-text'"></i>
                {{ item.file_name }}
              </span>
              <span v-else class="history-file">
                <i class="bi bi-fonts"></i> Text Input
              </span>
            </div>
            <span :class="['history-label', item.label === 'AI-Generated' ? 'ai' : 'human']">
              {{ item.label }} · {{ item.confidence }}%
            </span>
          </div>

          <div class="history-actions">
            <button
              v-if="item.has_pdf"
              type="button"
              class="btn-action btn-pdf"
              @click="openPdf(item.id)"
            >
              <i class="bi bi-file-earmark-pdf"></i> Lihat File PDF
            </button>
            <button
              type="button"
              class="btn-action"
              @click="toggleExpand(item.id)"
            >
              <i :class="expandedIds[item.id] ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
              {{ expandedIds[item.id] ? 'Sembunyikan Teks yang Dianalisis' : 'Lihat Teks yang Dianalisis' }}
            </button>
            <button
              type="button"
              class="btn-action btn-delete"
              @click="deleteItem(item.id)"
            >
              <i class="bi bi-trash"></i> Hapus
            </button>
          </div>

          <div v-if="expandedIds[item.id]" class="history-full-text">
            {{ item.text_preview }}
          </div>
        </div>

        <div class="history-footer">
          <span>{{ formatDate(group.created_at) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { authHeaders } from '../../utils/auth'

export default {
  name: 'RiwayatView',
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
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.page-header h1 {
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f3460;
}
.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(15, 52, 96, 0.05);
}
.history-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.history-entry-divider {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
}
.history-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.history-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}
.history-file {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  color: #0f3460;
  font-size: 0.95rem;
}
.pdf-icon {
  color: #dc2626;
}
.history-label {
  font-size: 0.8rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}
.history-label.ai {
  background: #fef2f2;
  color: #dc2626;
}
.history-label.human {
  background: #ecfdf5;
  color: #059669;
}
.history-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.btn-action {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #f1f5f9;
  color: #0f3460;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.btn-action:hover {
  background: #e2e8f0;
}
.btn-pdf {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}
.btn-pdf:hover {
  background: #fee2e2;
}
.btn-delete {
  color: #dc2626;
  border-color: #fecaca;
  background: #ffffff;
}
.btn-delete:hover {
  background: #fef2f2;
}
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.search-wrap {
  position: relative;
  flex: 1;
  min-width: 220px;
}
.search-wrap i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
}
.search-input {
  width: 100%;
  padding: 9px 12px 9px 36px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  font-size: 0.88rem;
}
.filter-tabs {
  display: flex;
  gap: 6px;
  background: #e2e8f0;
  padding: 3px;
  border-radius: 8px;
}
.filter-tab {
  border: none;
  background: transparent;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
}
.filter-tab.active {
  background: #0f3460;
  color: #ffffff;
}
.history-full-text {
  font-size: 0.88rem;
  color: #334155;
  line-height: 1.6;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px 14px;
  margin-bottom: 10px;
  white-space: pre-wrap;
  max-height: 360px;
  overflow-y: auto;
}
.history-footer {
  display: flex;
  justify-content: flex-end;
  font-size: 0.78rem;
  color: #64748b;
}
.error-box {
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 8px;
}
</style>
