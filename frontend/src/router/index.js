import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/views/Home/Home.vue'
import Riwayat from '../components/views/Riwayat.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/riwayat', component: Riwayat },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router