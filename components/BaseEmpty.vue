<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div class="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
      <component :is="iconComponent" class="h-8 w-8 text-neutral-400" />
    </div>
    <h3 class="mt-4 text-lg font-medium text-neutral-900">{{ title }}</h3>
    <p v-if="description" class="mt-2 text-sm text-neutral-500 max-w-sm">{{ description }}</p>
    <slot v-if="$slots.action" name="action" />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { FileText, Users, Ruler, ClipboardList, Package } from 'lucide-vue-next'

const iconMap: Record<string, typeof FileText> = {
  file: FileText,
  user: Users,
  measurement: Ruler,
  list: ClipboardList,
  pattern: Package
}

const props = defineProps<{
  title: string
  description?: string
  icon?: string
}>()

const iconComponent = computed(() => iconMap[props.icon || 'file'] || FileText)
</script>
