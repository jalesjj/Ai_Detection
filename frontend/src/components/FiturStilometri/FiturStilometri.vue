<template>
  <div v-if="fitur" class="fitur-wrap">
    <h3>Analisis Gaya Penulisan</h3>
    <div class="fitur-grid">
      <div v-for="(item, i) in daftarFitur" :key="i" class="fitur-card">
        <p class="fitur-nama">{{ item.label }}</p>
        <p class="fitur-nilai">{{ formatNilai(fitur[item.key], item.format) }}</p>
        <p class="fitur-ket">{{ item.ket }}</p>
      </div>
    </div>
  </div>
</template>

<script src="./FiturStilometri.js"></script>
<style scoped src="./FiturStilometri.css"></style>