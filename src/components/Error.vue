<template>
  <div class="error-container">
    <div class="error-icon">
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="40" fill="#fff5f5" stroke="#ffcdd2" stroke-width="3"/>
        <path d="M35 35 L65 65" stroke="#f44336" stroke-width="4" stroke-linecap="round"/>
        <path d="M65 35 L35 65" stroke="#f44336" stroke-width="4" stroke-linecap="round"/>
      </svg>
    </div>
    <h3 class="error-title">{{ title }}</h3>
    <p class="error-message">{{ message }}</p>
    <div class="error-details" v-if="details">
      <p>{{ details }}</p>
    </div>
    <slot name="action"></slot>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string;
  message?: string;
  details?: string;
}>();
</script>

<style scoped>
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.error-icon {
  width: 100px;
  height: 100px;
  margin-bottom: 24px;
}

.error-title {
  margin: 0 0 12px 0;
  font-size: 20px;
  font-weight: 600;
  color: #d32f2f;
}

.error-message {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #666;
  max-width: 400px;
}

.error-details {
  background: #fff5f5;
  border: 1px solid #ffcdd2;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  font-size: 12px;
  color: #d32f2f;
  max-width: 400px;
}

.error-details p {
  margin: 0;
}
</style>
