<template>
  <div class="empty-container">
    <div class="empty-icon">📭</div>
    <p class="empty-text">{{ text }}</p>
    <slot name="action"></slot>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  text?: string
}>()

const defaultText = ref('暂无数据')
const text = defineModel('text', { default: defaultText.value })
</script>
