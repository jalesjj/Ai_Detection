import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/views/Home/Home.vue'
import Riwayat from '../components/views/Riwayat.vue'
import { isLoggedIn } from '../utils/auth'

const routes = [
  { path: '/', component: Home },
  {
    path: '/riwayat',
    component: Riwayat,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !isLoggedIn()) {
    next('/')
  } else {
    next()
  }
})

export default router
