<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div class="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-4">
      <slot name="icon">
        <svg class="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </slot>
    </div>
    <h3 class="text-lg font-medium text-gray-700 mb-2">{{ title }}</h3>
    <p class="text-gray-500 text-sm max-w-xs mb-4">{{ message }}</p>
    <slot name="action" />
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string
  message?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '出错了',
  message: '加载数据时遇到了问题，请稍后重试。'
})
</script>
