<template>
  <div class="app-layout">
    <Sidebar />
    <div class="main-content">
      <header class="top-header">
        <div class="header-left">
          <span class="header-brand">AiDetector</span>
        </div>
        <div class="header-right">
          <template v-if="loggedIn">
            <span class="user-pill">
              <i class="bi bi-person-circle"></i>
              {{ authState.user.username }}
              <span :class="['role-badge', authState.user.role]">
                {{ authState.user.role }}
              </span>
            </span>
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
  </div>
</template>

<script>
import Sidebar from './components/Sidebar/Sidebar.vue'
import { authState, isLoggedIn, login, register, logout } from './utils/auth'

export default {
  name: 'App',
  components: { Sidebar },
  data() {
    return {
      authState,
      showModal: false,
      isRegisterMode: false,
      username: '',
      password: '',
      authError: '',
      authLoading: false,
    }
  },
  computed: {
    loggedIn() {
      return isLoggedIn()
    },
  },
  methods: {
    openModal() {
      this.authError = ''
      this.username = ''
      this.password = ''
      this.isRegisterMode = false
      this.showModal = true
    },
    async submitAuth() {
      this.authError = ''
      this.authLoading = true
      try {
        if (this.isRegisterMode) {
          await register(this.username, this.password)
        } else {
          await login(this.username, this.password)
        }
        this.showModal = false
      } catch (err) {
        this.authError = err.response?.data?.detail || 'Authentication failed'
      } finally {
        this.authLoading = false
      }
    },
    handleLogout() {
      logout()
      if (this.$route.path === '/riwayat' || this.$route.path === '/dashboard') {
        this.$router.push('/')
      }
    },
  },
}
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 100%;
  background: #f4f6fa;
  color: #0f172a;
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.app-layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
}
.main-content {
  flex: 1;
  min-width: 0;
  width: calc(100vw - 260px);
  max-width: calc(100vw - 260px);
  margin-left: 260px;
  padding: 24px 32px 32px;
}

@media (max-width: 768px) {
  .app-layout {
    flex-direction: column;
  }
  .main-content {
    width: 100%;
    max-width: 100%;
    margin-left: 0;
    padding: 16px;
  }
  .top-header {
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 14px;
  }
  .guest-note {
    display: none;
  }
  .modal-card {
    margin: 0 16px;
  }
}

.top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 20px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(15, 52, 96, 0.04);
}
.header-brand {
  font-weight: 700;
  font-size: 1rem;
  color: #0f3460;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.guest-note {
  font-size: 0.8rem;
  color: #64748b;
}
.user-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  color: #0f172a;
}
.role-badge {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 999px;
}
.role-badge.admin {
  background: #fef8e1;
  color: #b45309;
  border: 1px solid #f2c21a;
}
.role-badge.publik {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}
.btn-header-login,
.btn-header-logout {
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
}
.btn-header-login {
  background: #0f3460;
  color: #ffffff;
}
.btn-header-login:hover { background: #0a2647; }
.btn-header-logout {
  background: #f1f5f9;
  color: #334155;
}
.btn-header-logout:hover { background: #e2e8f0; }

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-card {
  width: 100%;
  max-width: 380px;
  background: #ffffff;
  border-radius: 14px;
  padding: 24px;
  box-shadow: 0 12px 32px rgba(15, 52, 96, 0.18);
}
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.modal-header h3 {
  font-size: 1.1rem;
  color: #0f3460;
}
.modal-close {
  background: none;
  border: none;
  font-size: 1.4rem;
  color: #64748b;
  cursor: pointer;
}
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.modal-form label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}
.modal-form input {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.92rem;
}
.modal-error {
  font-size: 0.82rem;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  padding: 8px 10px;
  border-radius: 6px;
}
.btn-modal-submit {
  margin-top: 6px;
  padding: 11px;
  background: #0f3460;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.btn-modal-submit:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
}
.modal-footer {
  margin-top: 14px;
  text-align: center;
}
.btn-toggle-mode {
  background: none;
  border: none;
  color: #0f3460;
  font-size: 0.82rem;
  cursor: pointer;
  text-decoration: underline;
}
</style>
