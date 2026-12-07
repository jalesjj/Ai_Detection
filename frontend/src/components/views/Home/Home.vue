<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div>
    <!-- Header -->
    <div class="page-header">
      <h1>Deteksi Teks Essay</h1>
    </div>

    <!-- Input Card -->
    <div class="card">
      <div class="card-title-row">
        <h2>Input Teks Essay</h2>
        <div class="tab-group">
          <button :class="['tab', mode === 'teks' ? 'active' : '']" @click="mode = 'teks'">Input Teks</button>
          <button :class="['tab', mode === 'file' ? 'active' : '']" @click="mode = 'file'">Upload File</button>
        </div>
      </div>

      <!-- Mode teks -->
      <textarea
        v-if="mode === 'teks'"
        v-model="inputText"
        placeholder="Paste teks essay di sini..."
        rows="8"
      ></textarea>

      <!-- Mode file -->
      <div v-else class="dropzone" @click="$refs.fileInput.click()">
        <input ref="fileInput" type="file" accept=".txt,.pdf" hidden @change="handleFile" />
        <i class="bi bi-file-earmark-break"></i>
        <p>Klik atau seret file ke sini</p>
        <p class="drop-sub">Format .txt atau .pdf · Maks. 5 MB</p>
      </div>

      <div class="char-count">{{ inputText.trim() ? inputText.trim().split(/\s+/).length : 0 }} kata</div>

      <button class="btn-analisis" @click="predict" :disabled="loading || !inputText">
        {{ loading ? 'Menganalisis...' : ' Analisis Teks' }}
      </button>
    </div>

    <!-- Error -->
    <div v-if="error" class="error-box">{{ error }}</div>

    <!-- Hasil -->
    <HasilDeteksi :hasil="result" />

    <div v-if="result && inputText" class="card teks-hasil-card">
      <h3 class="teks-hasil-judul">Teks yang Dianalisis</h3>
      <p class="teks-hasil-isi">{{ inputText }}</p>
    </div>

    <FiturStilometri :fitur="result ? result.fitur : null" />
  </div>
</template>

<script src="./Home.js"></script>
<style scoped src="./Home.css"></style>