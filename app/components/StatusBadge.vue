<template>
  <span 
    class="status-badge"
    :style="badgeStyle"
  >
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import type { PickupStatus, MaterialStatus, PickupType } from '~/app/types'
import { PICKUP_STATUS_CONFIG, PICKUP_TYPE_CONFIG, MATERIAL_STATUS_CONFIG } from '~/app/types'

const props = defineProps<{
  status?: PickupStatus | MaterialStatus
  type?: PickupType
  statusType?: 'pickup' | 'material' | 'type'
}>()

const getConfig = () => {
  if (props.statusType === 'type' && props.type) {
    return PICKUP_TYPE_CONFIG[props.type]
  }
  if (props.statusType === 'material' && props.status) {
    return MATERIAL_STATUS_CONFIG[props.status as MaterialStatus]
  }
  if (props.status) {
    return PICKUP_STATUS_CONFIG[props.status as PickupStatus]
  }
  return { label: '未知', color: '#64748b' }
}

const config = computed(() => getConfig())
const label = computed(() => config.value.label)
const badgeStyle = computed(() => ({
  backgroundColor: `${config.value.color}15`,
  color: config.value.color,
  borderColor: `${config.value.color}30`
}))
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 9999px;
  border: 1px solid;
  white-space: nowrap;
}
</style>
