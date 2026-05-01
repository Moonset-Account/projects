<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div class="flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
      <AlertTriangle class="h-8 w-8 text-red-500" />
    </div>
    <h3 class="mt-4 text-lg font-medium text-neutral-900">{{ title }}</h3>
    <p v-if="message" class="mt-2 text-sm text-neutral-500 max-w-sm">{{ message }}</p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

defineProps<{
  title: string
  message?: string
}>()
</script>
