<template>
  <div class="flex flex-col items-center justify-center py-12">
    <div class="relative">
      <div
        class="w-12 h-12 rounded-full border-4 border-gray-200 animate-spin"
        :class="{ 'border-blue-500': size === 'default', 'border-t-4': true }"
        :style="{
          width: `${sizeMap[size].width}px`,
          height: `${sizeMap[size].height}px`,
        }"
      ></div>
    </div>
    <p v-if="text" class="mt-4 text-gray-500" :class="sizeMap[size].textClass">
      {{ text }}
    </p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  size?: 'sm' | 'default' | 'lg';
  text?: string;
}

const props = withDefaults(defineProps<Props>(), {
  size: 'default',
});

const sizeMap = {
  sm: { width: 24, height: 24, textClass: 'text-sm' },
  default: { width: 48, height: 48, textClass: 'text-base' },
  lg: { width: 64, height: 64, textClass: 'text-lg' },
};
</script>
