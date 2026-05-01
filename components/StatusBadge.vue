<template>
  <span :class="`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor}`">
    {{ statusLabel }}
  </span>
</template>

<script setup lang="ts">
import type { OrderStatus } from '~/types'

const props = defineProps<{
  status: OrderStatus
}>()

const { getStatusLabel, getStatusColor } = useOrders()

const statusLabel = computed(() => getStatusLabel(props.status))
const statusColor = computed(() => getStatusColor(props.status))
</script>
