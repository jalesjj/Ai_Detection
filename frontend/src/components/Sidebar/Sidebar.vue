<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="sidebar">
    <!-- <div class="logo">
      <div class="logo-icon">ED</div>
      <div class="logo-text">
        <span class="logo-title">EduDetect</span>
        <span class="logo-sub">AI Text Detection · PENS</span>
      </div>
    </div> -->

    <div class="nav-section">
      <p class="nav-label">NAVIGASI</p>
      <router-link to="/" class="nav-item">
        <i class="bi bi-file-earmark-break"></i> Deteksi Essay
      </router-link>
      <router-link to="/riwayat" class="nav-item">
        <i class="bi bi-clock-history nav-icon"></i> Riwayat Deteksi
      </router-link>
    </div>

    <div class="nav-section">
      <p class="nav-label">ADMIN</p>
      <router-link to="/dashboard" class="nav-item">
        <i class="bi bi-columns-gap nav-icon"></i> Dashboard
      </router-link>
    </div>

  </div>
</template>

<script src="./Sidebar.js"></script>
<style scoped src="./Sidebar.css"></style>