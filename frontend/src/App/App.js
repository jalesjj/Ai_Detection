import Sidebar from '../components/Sidebar/Sidebar.vue'
import { authState, isLoggedIn, login, register, updateProfile, logout } from '../utils/auth'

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
      showProfileModal: false,
      profileUsername: '',
      currentPassword: '',
      newPassword: '',
      profileError: '',
      profileSuccess: '',
      profileLoading: false,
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
        if (this.$route.path === '/') {
          this.$router.push('/dashboard')
        }
      } catch (err) {
        this.authError = err.response?.data?.detail || 'Authentication failed'
      } finally {
        this.authLoading = false
      }
    },
    handleLogout() {
      logout()
      if (this.$route.path !== '/') {
        this.$router.push('/')
      }
    },
    openProfileModal() {
      this.profileUsername = this.authState.user?.username || ''
      this.currentPassword = ''
      this.newPassword = ''
      this.profileError = ''
      this.profileSuccess = ''
      this.showProfileModal = true
    },
    async submitProfile() {
      this.profileError = ''
      this.profileSuccess = ''
      this.profileLoading = true
      try {
        await updateProfile({
          new_username: this.profileUsername,
          current_password: this.currentPassword || null,
          new_password: this.newPassword || null,
        })
        this.profileSuccess = 'Profil berhasil diperbarui!'
        this.currentPassword = ''
        this.newPassword = ''
      } catch (err) {
        this.profileError = err.response?.data?.detail || 'Gagal memperbarui profil'
      } finally {
        this.profileLoading = false
      }
    },
  },
}
