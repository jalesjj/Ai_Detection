<template>
  <div id="app">
    <Sidebar />
    <div class="main-content">
      <router-view />
    </div>
  </div>
</template>

<script>
import Sidebar from './components/Sidebar/Sidebar.vue'

export default {
  name: 'App',
  components: { Sidebar }
}
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #f4f6fa;
  color: #0f172a;
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
#app {
  display: flex;
  min-height: 100vh;
}
.main-content {
  flex: 1;
  margin-left: 260px;
  padding: 32px;
}
</style>