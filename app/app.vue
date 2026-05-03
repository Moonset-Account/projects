<template>
  <div class="app-layout">
    <NavBar />
    <main class="main-content">
      <NuxtPage />
    </main>
    <NuxtRouteAnnouncer />
  </div>
</template>

<script setup>
</script>

<style>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding: 1.5rem;
}

@media (max-width: 768px) {
  .main-content {
    padding: 1rem;
  }
}
</style>
