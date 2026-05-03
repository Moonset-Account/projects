<template>
  <span
    class="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border"
    :class="badgeClass"
  >
    <span v-if="showIcon">{{ icon }}</span>
    {{ name }}
  </span>
</template>

<script setup lang="ts">
interface Props {
  name: string;
  icon?: string;
  showIcon?: boolean;
  variant?: 'default' | 'warning' | 'danger';
}

const props = withDefaults(defineProps<Props>(), {
  icon: '⚠️',
  showIcon: true,
  variant: 'default',
});

const variantClasses = {
  default: 'bg-gray-50 border-gray-200 text-gray-700',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  danger: 'bg-red-50 border-red-200 text-red-800',
};

const badgeClass = computed(() => variantClasses[props.variant]);
</script>
