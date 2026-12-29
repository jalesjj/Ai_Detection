<template>
  <div ref="root" class="export-wrap">
    <button
      type="button"
      :class="['btn-export-main', { open: isOpen }]"
      :disabled="!entries || entries.length === 0"
      @click="toggleOpen"
    >
      <i class="bi bi-download"></i>
      <span>{{ label }}</span>
      <i :class="['bi', isOpen ? 'bi-chevron-left' : 'bi-chevron-right', 'chevron-icon']"></i>
    </button>

    <div v-if="isOpen" class="export-branches">
      <button type="button" class="btn-export-branch btn-branch-pdf" @click="handleExportPdf">
        <i class="bi bi-file-earmark-pdf-fill"></i> PDF
      </button>
      <button type="button" class="btn-export-branch btn-branch-csv" @click="handleExportCsv">
        <i class="bi bi-filetype-csv"></i> CSV
      </button>
    </div>
  </div>
</template>

<script src="./ExportButton.js"></script>
<style scoped src="./ExportButton.css"></style>
