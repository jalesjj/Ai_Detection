import { createRouter, createWebHistory } from 'vue-router'
import GuestLanding from '../components/views/GuestLanding/GuestLanding.vue'
import Home from '../components/views/Home/Home.vue'
import Riwayat from '../components/views/Riwayat/Riwayat.vue'
import AdminModels from '../components/views/AdminModels/AdminModels.vue'
import { isLoggedIn, isAdmin } from '../utils/auth'

const routes = [
  {
    path: '/',
    component: GuestLanding,
    meta: { guestOnly: true },
  },
  {
    path: '/dashboard',
    component: Home,
    meta: { requiresAuth: true },
  },
  {
    path: '/riwayat',
    component: Riwayat,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/models',
    component: AdminModels,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  if (to.meta.guestOnly && isLoggedIn()) {
    next('/dashboard')
  } else if (to.meta.requiresAuth && !isLoggedIn()) {
    next('/')
  } else if (to.meta.requiresAdmin && !isAdmin()) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
