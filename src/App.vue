<template>
  <div class="app">
    <nav class="navbar">
      <div class="navbar-brand">
        <div class="logo">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
          </svg>
        </div>
        <div class="brand-text">
          <h1>Farm CSA</h1>
          <span>蔬菜箱采摘与配送系统</span>
        </div>
      </div>
      <div class="navbar-nav">
        <router-link 
          v-slot="{ isActive, navigate }" 
          to="/harvest"
        >
          <button 
            class="nav-btn" 
            :class="{ active: isActive }"
            @click="navigate"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 7l5 3-5 3-5-3 5-3z" fill="currentColor"/>
            </svg>
            采摘计划
          </button>
        </router-link>
        <router-link 
          v-slot="{ isActive, navigate }" 
          to="/delivery"
        >
          <button 
            class="nav-btn" 
            :class="{ active: isActive }"
            @click="navigate"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 7c0-1.1-.9-2-2-2h-3v2h3v2.65L13.52 14H10V9H6c-2.21 0-4 1.79-4 4v3h2c0 1.66 1.34 3 3 3s3-1.34 3-3h4.48L19 10.35V7zM7 17c-.55 0-1-.45-1-1h2c0 .55-.45 1-1 1z" fill="currentColor"/>
              <path d="M5 6h5v2H5zm14 7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm0 4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" fill="currentColor"/>
            </svg>
            配送路线
          </button>
        </router-link>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { initializeSampleData } from './db';

onMounted(async () => {
  await initializeSampleData();
});
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4f5e9 100%);
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.logo svg {
  width: 24px;
  height: 24px;
}

.brand-text h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #2d3748;
}

.brand-text span {
  font-size: 12px;
  color: #718096;
}

.navbar-nav {
  display: flex;
  gap: 8px;
}

.nav-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #718096;
  background: transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-btn svg {
  width: 20px;
  height: 20px;
}

.nav-btn:hover {
  background: #f0fdf4;
  color: #4CAF50;
}

.nav-btn.active {
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
  color: white;
}

.main-content {
  min-height: calc(100vh - 76px);
}

@media (max-width: 640px) {
  .navbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .navbar-nav {
    width: 100%;
    justify-content: stretch;
  }

  .nav-btn {
    flex: 1;
    justify-content: center;
  }

  .brand-text span {
    display: none;
  }
}
</style>
