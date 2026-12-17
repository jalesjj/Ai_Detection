<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="sidebar">
    <div class="nav-section">
      <p class="nav-label">NAVIGATION</p>
      <router-link to="/" class="nav-item">
        <i class="bi bi-file-earmark-break"></i> Essay Detection
      </router-link>
      <router-link v-if="loggedIn" to="/riwayat" class="nav-item">
        <i class="bi bi-clock-history nav-icon"></i> Detection History
      </router-link>
      <div v-else class="nav-item nav-locked" title="Login to access Detection History">
        <i class="bi bi-lock nav-icon"></i> Detection History
      </div>
    </div>

    <div v-if="adminUser" class="nav-section">
      <p class="nav-label">ADMIN</p>
      <router-link to="/riwayat" class="nav-item">
        <i class="bi bi-columns-gap nav-icon"></i> All History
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
