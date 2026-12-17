<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div>
    <!-- Header -->
    <div class="page-header">
      <h1>Essay Text Detection</h1>
    </div>

    <!-- Input Card -->
    <div class="card">
      <div class="card-title-row">
        <h2>Essay Text Input</h2>
        <div class="tab-group">
          <button :class="['tab', mode === 'teks' ? 'active' : '']" @click="mode = 'teks'">Text Input</button>
          <button :class="['tab', mode === 'file' ? 'active' : '']" @click="mode = 'file'">Upload File</button>
        </div>
      </div>

      <!-- Mode teks -->
      <textarea
        v-if="mode === 'teks'"
        v-model="inputText"
        placeholder="Paste essay text here..."
        rows="8"
      ></textarea>

      <!-- Mode file -->
      <div
        v-else
        :class="['dropzone', { 'dropzone-has-files': uploadedFiles.length > 0, 'dropzone-dragging': isDragging }]"
        @click="$refs.fileInput.click()"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="handleDrop"
      >
        <input ref="fileInput" type="file" accept=".txt,.pdf" multiple hidden @change="handleFile" />
        <template v-if="uploadedFiles.length === 0">
          <i class="bi bi-file-earmark-break drop-icon"></i>
          <p>Click or drag file here</p>
          <p class="drop-sub">Format .txt or .pdf · Max. 5 MB · Multiple files supported</p>
        </template>
        <template v-else>
          <div class="file-preview-grid">
            <div v-for="(item, idx) in uploadedFiles" :key="idx" class="file-preview-item" @click.stop>
              <i :class="item.name.toLowerCase().endsWith('.pdf') ? 'bi bi-file-earmark-pdf-fill file-preview-icon pdf' : 'bi bi-file-earmark-text-fill file-preview-icon txt'"></i>
              <span class="file-preview-name" :title="item.name">{{ item.name }}</span>
              <button type="button" class="file-remove-btn" @click.stop="removeFile(idx)" title="Remove file">
                <i class="bi bi-x-circle-fill"></i>
              </button>
            </div>
          </div>
          <p class="drop-sub">Click or drag to add more files ({{ uploadedFiles.length }} selected)</p>
        </template>
      </div>

      <div v-if="mode === 'teks'" class="char-count">{{ inputText.trim() ? inputText.trim().split(/\s+/).length : 0 }} words</div>

      <button
        class="btn-analisis"
        @click="predict"
        :disabled="loading || (mode === 'teks' ? !inputText.trim() : uploadedFiles.length === 0)"
      >
        {{ loading ? 'Analyzing...' : (mode === 'file' ? `Analyze ${uploadedFiles.length || ''} File${uploadedFiles.length > 1 ? 's' : ''}` : 'Analyze Text') }}
      </button>
    </div>

    <!-- Error -->
    <div v-if="error" class="error-box">{{ error }}</div>

    <!-- Hasil -->
    <div v-for="(item, idx) in results" :key="idx" class="card result-card">
      <div v-if="item.fileName" class="result-file-header">
        <i :class="item.fileName.toLowerCase().endsWith('.pdf') ? 'bi bi-file-earmark-pdf-fill pdf' : 'bi bi-file-earmark-text-fill txt'"></i>
        <span>{{ item.fileName }}</span>
      </div>

      <div v-if="item.error" class="error-box">{{ item.error }}</div>

      <template v-else-if="item.result">
        <HasilDeteksi :hasil="item.result" />

        <!-- Perbandingan 2 Model -->
        <div class="model-grid">
          <div class="card model-card">
            <span class="model-tag">Model 1</span>
            <h3 class="model-nama">Random Forest (Stylometry)</h3>
            <p class="model-hasil">
              {{ item.result.label }} · <strong>{{ item.result.confidence }}%</strong>
            </p>
          </div>
          <div class="card model-card model-placeholder">
            <span class="model-tag">Model 2</span>
            <h3 class="model-nama">Algorithm 2 (not built yet)</h3>
            <p class="model-hasil">-</p>
          </div>
        </div>

        <div v-if="item.text" class="card teks-hasil-card">
          <h3 class="teks-hasil-judul">Analyzed Text</h3>
          <p class="teks-hasil-isi">{{ item.text }}</p>
        </div>

        <FiturStilometri :fitur="item.result ? item.result.fitur : null" />
      </template>
    </div>
  </div>
</template>

<script src="./Home.js"></script>
<style scoped src="./Home.css"></style>