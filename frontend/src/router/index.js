import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/views/Home/Home.vue'
import Riwayat from '../components/views/Riwayat/Riwayat.vue'
import AdminModels from '../components/views/AdminModels/AdminModels.vue'
import { isLoggedIn, isAdmin } from '../utils/auth'

const routes = [
  { path: '/', component: Home },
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
  if (to.meta.requiresAuth && !isLoggedIn()) {
    next('/')
  } else if (to.meta.requiresAdmin && !isAdmin()) {
    next('/')
  } else {
    next()
  }
})

export default router
