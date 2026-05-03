<template>
  <div class="flex flex-col items-center justify-center py-12 text-center">
    <div
      class="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4"
    >
      <span class="text-4xl">{{ icon }}</span>
    </div>
    <h3 class="text-lg font-medium text-gray-700 mb-2">{{ title }}</h3>
    <p class="text-gray-500 text-sm max-w-md">{{ description }}</p>
    <slot name="action" />
  </div>
</template>

<script setup lang="ts">
interface Props {
  icon?: string;
  title?: string;
  description?: string;
}

withDefaults(defineProps<Props>(), {
  icon: '📭',
  title: '暂无数据',
  description: '还没有添加任何内容，快来添加第一条数据吧',
});
</script>
