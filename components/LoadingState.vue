<template>
  <div class="flex flex-col items-center justify-center py-12 px-4">
    <div class="relative">
      <div class="w-12 h-12 rounded-full border-4 border-gray-200"></div>
      <div class="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin absolute top-0 left-0"></div>
    </div>
    <p class="mt-4 text-gray-500 text-sm">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string
}

const props = withDefaults(defineProps<Props>(), {
  message: '加载中...'
})
</script>
