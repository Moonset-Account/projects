<template>
  <span :class="`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColor}`">
    <span v-if="props.priority === 'URGENT'" class="mr-1">🔥</span>
    {{ priorityLabel }}
  </span>
</template>

<script setup lang="ts">
import type { Priority } from '~/types'

const props = defineProps<{
  priority: Priority
}>()

const { getPriorityLabel, getPriorityColor } = useOrders()

const priorityLabel = computed(() => getPriorityLabel(props.priority))
const priorityColor = computed(() => getPriorityColor(props.priority))
</script>
