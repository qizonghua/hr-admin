<template>
  <div class="app-wrapper">
    <Sidebar />

    <div class="main-container" :class="{ 'is-collapsed': sidebarCollapsed }">
      <Navbar />
      <section class="app-main">
        <transition name="fade" mode="out-in">
          <router-view :key="$route.path" />
        </transition>
      </section>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'

export default {
  name: 'Layout',
  components: { Sidebar, Navbar },
  computed: {
    ...mapState('app', ['sidebarCollapsed'])
  }
}
</script>

<style scoped>
.app-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
}

.main-container {
  min-height: 100%;
  margin-left: 224px;
  transition: margin-left 0.25s ease;
  background: #f0f2f5;
}

.main-container.is-collapsed {
  margin-left: 64px;
}

.app-main {
  padding: 0;
  min-height: calc(100vh - 56px);
}
</style>
