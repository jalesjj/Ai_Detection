import { reactive } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

function loadStoredUser() {
  try {
    const raw = localStorage.getItem('auth_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const authState = reactive({
  token: localStorage.getItem('auth_token') || null,
  user: loadStoredUser(),
})

export function isLoggedIn() {
  return Boolean(authState.token && authState.user)
}

export function isAdmin() {
  return authState.user?.role === 'admin'
}

export function authHeaders() {
  return authState.token
    ? { Authorization: `Bearer ${authState.token}` }
    : {}
}

export async function login(username, password) {
  const res = await axios.post(`${API_URL}/api/auth/login`, { username, password })
  authState.token = res.data.access_token
  authState.user = res.data.user
  localStorage.setItem('auth_token', res.data.access_token)
  localStorage.setItem('auth_user', JSON.stringify(res.data.user))
  return res.data.user
}

export async function register(username, password) {
  const res = await axios.post(`${API_URL}/api/auth/register`, { username, password })
  authState.token = res.data.access_token
  authState.user = res.data.user
  localStorage.setItem('auth_token', res.data.access_token)
  localStorage.setItem('auth_user', JSON.stringify(res.data.user))
  return res.data.user
}

export async function updateProfile(payload) {
  const res = await axios.put(`${API_URL}/api/auth/profile`, payload, {
    headers: authHeaders(),
  })
  authState.token = res.data.access_token
  authState.user = res.data.user
  localStorage.setItem('auth_token', res.data.access_token)
  localStorage.setItem('auth_user', JSON.stringify(res.data.user))
  return res.data.user
}

export function logout() {
  authState.token = null
  authState.user = null
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')
}
