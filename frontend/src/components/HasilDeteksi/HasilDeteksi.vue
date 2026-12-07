<template>
  <div v-if="hasil" class="hasil-wrap">

    <!-- Label utama -->
    <div :class="['label-utama', hasil.label === 'AI-Generated' ? 'ai' : 'human']">
      <i :class="hasil.label === 'AI-Generated' ? 'bi bi-openai label-icon' : 'bi bi-person-check-fill label-icon'"></i>
      <div>
        <p class="label-judul">{{ hasil.label }}</p>
        <p class="label-sub">
          {{ hasil.label === 'AI-Generated'
            ? 'Teks ini kemungkinan besar dihasilkan oleh model bahasa besar (LLM)'
            : 'Teks ini kemungkinan besar ditulis oleh manusia' }}
        </p>
      </div>
      <span class="label-persen">{{ hasil.confidence }}%</span>
    </div>

    <!-- Bar probabilitas -->
    <div class="bar-wrap">
      <div class="bar-human" :style="{ width: widthHuman + '%' }">
        Human {{ hasil.detail.prob_human }}%
      </div>
      <div class="bar-ai" :style="{ width: widthAi + '%' }">
        AI {{ hasil.detail.prob_ai }}%
      </div>
    </div>

  </div>
</template>

<script src="./HasilDeteksi.js"></script>
<style scoped src="./HasilDeteksi.css"></style>