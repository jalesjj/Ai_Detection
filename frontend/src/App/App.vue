<template>
  <div :class="['app-layout', $route.path === '/riwayat' ? 'theme-lime' : ($route.path === '/admin/models' || $route.path === '/') ? 'theme-pink' : 'theme-peach']">
    <Sidebar v-if="loggedIn" />
    <div :class="['main-content', { 'guest-layout': !loggedIn }]">
      <header class="top-header">
        <div class="header-left">
          <span class="header-brand">AiDetector</span>
        </div>
        <div class="header-right">
          <template v-if="loggedIn">
            <button type="button" class="user-pill user-pill-btn" @click="openProfileModal" title="Edit Username / Password">
              <i class="bi bi-person-circle"></i>
              {{ authState.user.username }}
              <span :class="['role-badge', authState.user.role]">
                {{ authState.user.role }}
              </span>
              <i class="bi bi-pencil-square edit-icon"></i>
            </button>
            <button class="btn-header-logout" @click="handleLogout">Logout</button>
          </template>
          <template v-else>
            <span class="guest-note">Guest Mode (History disabled)</span>
            <button class="btn-header-login" @click="openModal">
              <i class="bi bi-box-arrow-in-right"></i> Login
            </button>
          </template>
        </div>
      </header>

      <router-view />
    </div>

    <!-- Login / Register Modal -->
    <div v-if="showModal" class="modal-backdrop" @click.self="showModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>{{ isRegisterMode ? 'Register (Publik)' : 'Login' }}</h3>
          <button class="modal-close" @click="showModal = false">&times;</button>
        </div>

        <form @submit.prevent="submitAuth" class="modal-form">
          <label>Username</label>
          <input v-model="username" type="text" placeholder="Enter username" required />

          <label>Password</label>
          <input v-model="password" type="password" placeholder="Enter password" required />

          <div v-if="authError" class="modal-error">{{ authError }}</div>

          <button type="submit" class="btn-modal-submit" :disabled="authLoading">
            {{ authLoading ? 'Please wait...' : (isRegisterMode ? 'Register' : 'Login') }}
          </button>
        </form>

        <div class="modal-footer">
          <button type="button" class="btn-toggle-mode" @click="isRegisterMode = !isRegisterMode; authError = ''">
            {{ isRegisterMode ? 'Already have an account? Login' : "Don't have an account? Register" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Profile Settings Modal -->
    <div v-if="showProfileModal" class="modal-backdrop" @click.self="showProfileModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>Account Settings</h3>
          <button class="modal-close" @click="showProfileModal = false">&times;</button>
        </div>

        <form @submit.prevent="submitProfile" class="modal-form">
          <label>Username</label>
          <input v-model="profileUsername" type="text" placeholder="New username" required />

          <label>Current Password (isi jika ingin ganti password)</label>
          <input v-model="currentPassword" type="password" placeholder="Current password" />

          <label>New Password (opsional)</label>
          <input v-model="newPassword" type="password" placeholder="New password" />

          <div v-if="profileError" class="modal-error">{{ profileError }}</div>
          <div v-if="profileSuccess" class="modal-success">{{ profileSuccess }}</div>

          <button type="submit" class="btn-modal-submit" :disabled="profileLoading">
            {{ profileLoading ? 'Saving...' : 'Save Changes' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script src="./App.js"></script>
<style src="./App.css"></style>
