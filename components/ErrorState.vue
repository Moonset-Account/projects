<template>
  <div class="error-container">
    <div class="error-icon">⚠️</div>
    <h3 class="error-title">{{ title }}</h3>
    <p class="error-text">{{ message }}</p>
    <slot name="action"></slot>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
  message?: string
}>()

const defaultTitle = ref('加载失败')
const defaultMessage = ref('请稍后重试或联系管理员')

const title = defineModel('title', { default: defaultTitle.value })
const message = defineModel('message', { default: defaultMessage.value })
</script>
