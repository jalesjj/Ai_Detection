<!-- eslint-disable vue/multi-word-component-names -->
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
        <div class="history-card-top">
          <ExportButton
            :label="group.items.length > 1 ? `Export (${group.items.length} Files)` : 'Export'"
            :entries="buildGroupExportEntries(group)"
          />
        </div>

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
          <span class="history-date">{{ formatDate(group.created_at) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="./Riwayat.js"></script>
<style scoped src="./Riwayat.css"></style>
