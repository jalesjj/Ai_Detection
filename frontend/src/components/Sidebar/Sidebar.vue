<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="sidebar">
    <div class="nav-section">
      <p class="nav-label">NAVIGATION</p>
      <router-link to="/dashboard" class="nav-item">
        <i class="bi bi-file-earmark-break"></i> Essay Detection
      </router-link>
      <router-link v-if="loggedIn" to="/riwayat" class="nav-item">
        <i class="bi bi-clock-history nav-icon"></i> Detection History
      </router-link>
    </div>

    <div v-if="adminUser" class="nav-section">
      <p class="nav-label">ADMIN</p>
      <router-link to="/admin/models" class="nav-item">
        <i class="bi bi-cpu nav-icon"></i> Models
      </router-link>
    </div>
  </div>
</template>

<script>
import { isLoggedIn, isAdmin } from '../../utils/auth'

export default {
  name: 'SidebarNav',
  computed: {
    loggedIn() {
      return isLoggedIn()
    },
    adminUser() {
      return isAdmin()
    },
  },
}
</script>
<style scoped src="./Sidebar.css"></style>
