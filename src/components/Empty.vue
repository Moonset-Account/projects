<template>
  <div class="empty-container">
    <div class="empty-icon">
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="15" y="25" width="70" height="60" rx="8" fill="#f5f5f5" stroke="#e0e0e0" stroke-width="2"/>
        <path d="M35 50 L45 60 L65 40" stroke="#e0e0e0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="35" cy="35" r="5" fill="#e0e0e0"/>
        <circle cx="50" cy="35" r="5" fill="#e0e0e0"/>
      </svg>
    </div>
    <h3 class="empty-title">{{ title }}</h3>
    <p class="empty-description">{{ description }}</p>
    <slot name="action"></slot>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string;
  description?: string;
}>();
</script>

<style scoped>
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #666;
  text-align: center;
}

.empty-icon {
  width: 120px;
  height: 120px;
  margin-bottom: 24px;
}

.empty-title {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.empty-description {
  margin: 0;
  font-size: 14px;
  color: #999;
}
</style>
