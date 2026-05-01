<template>
  <div class="loading-container">
    <div class="loading-spinner"></div>
    <p class="loading-text">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  text?: string
}>()

const defaultText = ref('加载中...')
const text = defineModel('text', { default: defaultText.value })
</script>
