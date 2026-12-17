<template>
  <div>
    <div class="page-header">
      <h1>Detection History</h1>
      <span v-if="isAdminUser" class="badge">Admin View (All Users)</span>
    </div>

    <div v-if="loading" class="card">Loading history...</div>
    <div v-else-if="error" class="error-box">{{ error }}</div>
    <div v-else-if="items.length === 0" class="card">No detection history yet.</div>

    <div v-else class="history-list">
      <div v-for="item in items" :key="item.id" class="card history-card">
        <div class="history-top">
          <div class="history-meta">
            <span v-if="item.file_name" class="history-file">
              <i class="bi bi-file-earmark-text"></i> {{ item.file_name }}
            </span>
            <span v-else class="history-file">
              <i class="bi bi-fonts"></i> Text Input
            </span>
            <span v-if="isAdminUser" class="history-user">by {{ item.username }}</span>
          </div>
          <span :class="['history-label', item.label === 'AI-Generated' ? 'ai' : 'human']">
            {{ item.label }} · {{ item.confidence }}%
          </span>
        </div>
        <p class="history-preview">{{ item.text_preview }}</p>
        <div class="history-footer">
          <span>Human: {{ item.prob_human }}% · AI: {{ item.prob_ai }}%</span>
          <span>{{ formatDate(item.created_at) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { authHeaders, isAdmin } from '../../utils/auth'

export default {
  name: 'RiwayatView',
  data() {
    return {
      items: [],
      loading: false,
      error: null,
    }
  },
  computed: {
    isAdminUser() {
      return isAdmin()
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
    formatDate(iso) {
      if (!iso) return ''
      return new Date(iso).toLocaleString()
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
.badge {
  font-size: 0.8rem;
  font-weight: 600;
  color: #0f3460;
  background: #fef8e1;
  border: 1px solid #f2c21a;
  padding: 4px 12px;
  border-radius: 20px;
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
.history-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.history-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}
.history-file {
  font-weight: 700;
  color: #0f3460;
  font-size: 0.92rem;
}
.history-user {
  font-size: 0.8rem;
  color: #64748b;
}
.history-label {
  font-size: 0.8rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}
.history-label.ai {
  background: #fef2f2;
  color: #dc2626;
}
.history-label.human {
  background: #ecfdf5;
  color: #059669;
}
.history-preview {
  font-size: 0.88rem;
  color: #334155;
  line-height: 1.5;
  margin-bottom: 10px;
}
.history-footer {
  display: flex;
  justify-content: space-between;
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
