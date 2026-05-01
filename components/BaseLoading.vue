<template>
  <div class="flex flex-col items-center justify-center py-12 px-4">
    <div class="relative">
      <div class="h-12 w-12 animate-spin rounded-full border-4 border-neutral-200 border-t-primary-600"></div>
      <div class="absolute inset-0 h-12 w-12 animate-ping rounded-full border-4 border-primary-500 opacity-20"></div>
    </div>
    <p v-if="text" class="mt-4 text-sm text-neutral-500">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  text?: string
}>()
</script>
