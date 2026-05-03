<template>
  <div class="flex flex-col items-center justify-center py-12 text-center">
    <div
      class="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-4"
    >
      <span class="text-4xl">⚠️</span>
    </div>
    <h3 class="text-lg font-medium text-red-700 mb-2">{{ title }}</h3>
    <p class="text-red-500 text-sm max-w-md mb-4">
      {{ description }}
    </p>
    <button
      v-if="retryable"
      @click="$emit('retry')"
      class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      重试
    </button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string;
  description?: string;
  retryable?: boolean;
}

withDefaults(defineProps<Props>(), {
  title: '加载出错',
  description: '抱歉，加载数据时出现了错误，请稍后重试',
  retryable: true,
});

defineEmits<{
  (e: 'retry'): void;
}>();
</script>
