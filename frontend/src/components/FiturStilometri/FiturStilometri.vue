

<template>
  <div v-if="fitur" class="fitur-wrap">
    <h3>Writing Style Analysis</h3>
    <div class="fitur-grid">
      <div v-for="(item, i) in daftarFitur" :key="i" class="fitur-card">
        <p class="fitur-nama">{{ item.label }}</p>
        <p class="fitur-nilai">{{ formatTeks(item.key, fitur[item.key]) }}</p>
      </div>
    </div>
  </div>
</template>

<script src="./FiturStilometri.js"></script>
<style scoped src="./FiturStilometri.css"></style>