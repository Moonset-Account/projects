<template>
  <div 
    class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
    :class="{ 'border-red-400 bg-red-50': order.isUrgent }"
    draggable="true"
    @dragstart="onDragStart"
    @dragend="onDragEnd"
    @dragover.prevent
    @drop="onDrop"
  >
    <div class="flex justify-between items-start mb-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="text-sm font-mono text-gray-600">{{ order.orderNumber }}</span>
          <PriorityBadge :priority="order.priority" />
          <span v-if="order.isUrgent" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
            🔥 加急
          </span>
        </div>
        <h4 class="font-medium text-gray-900 mt-1">{{ order.customerName }}</h4>
        <p v-if="order.customerPhone" class="text-sm text-gray-500">{{ order.customerPhone }}</p>
      </div>
      <StatusBadge :status="order.status" />
    </div>

    <div class="bg-gray-50 rounded-lg p-3 mb-3">
      <div class="grid grid-cols-2 gap-2 text-sm">
        <div>
          <span class="text-gray-500">尺寸：</span>
          <span class="font-medium">{{ order.width }} × {{ order.height }} {{ order.unit }}</span>
        </div>
        <div>
          <span class="text-gray-500">数量：</span>
          <span class="font-medium">{{ order.quantity }} 份</span>
        </div>
        <div v-if="order.material">
          <span class="text-gray-500">材质：</span>
          <span class="font-medium">{{ order.material }}</span>
        </div>
        <div>
          <span class="text-gray-500">队列位置：</span>
          <span class="font-medium">#{{ order.queuePosition }}</span>
        </div>
      </div>
    </div>

    <div v-if="order.processTags.length > 0" class="mb-3">
      <div class="flex flex-wrap gap-2">
        <span 
          v-for="tag in order.processTags" 
          :key="tag"
          class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
        >
          {{ tag }}
        </span>
      </div>
    </div>

    <div v-if="order.notes" class="text-sm text-gray-500 mb-3">
      <span class="text-gray-400">备注：</span>{{ order.notes }}
    </div>

    <div class="flex justify-between items-center pt-3 border-t border-gray-100">
      <span class="text-xs text-gray-400">
        创建于 {{ formatDate(order.createdAt) }}
      </span>
      <div class="flex gap-2">
        <button 
          v-if="order.status === 'PENDING'"
          @click.stop="$emit('startProduction', order)"
          class="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          开始生产
        </button>
        <button 
          v-if="order.status === 'IN_PRODUCTION'"
          @click.stop="$emit('completeOrder', order)"
          class="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
        >
          完成生产
        </button>
        <button 
          v-if="order.status === 'COMPLETED'"
          @click.stop="$emit('readyForPickup', order)"
          class="px-3 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
        >
          待取件
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Order, OrderStatus } from '~/types'

const props = defineProps<{
  order: Order
}>()

const emit = defineEmits<{
  (e: 'startProduction', order: Order): void
  (e: 'completeOrder', order: Order): void
  (e: 'readyForPickup', order: Order): void
  (e: 'dragStart', orderId: string): void
  (e: 'dragEnd'): void
  (e: 'drop', targetOrderId: string): void
}>()

const formatDate = (date: Date) => {
  const d = new Date(date)
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

const onDragStart = (event: DragEvent) => {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', props.order.id)
  }
  emit('dragStart', props.order.id)
}

const onDragEnd = () => {
  emit('dragEnd')
}

const onDrop = (event: DragEvent) => {
  if (event.dataTransfer) {
    const draggedOrderId = event.dataTransfer.getData('text/plain')
    if (draggedOrderId && draggedOrderId !== props.order.id) {
      emit('drop', props.order.id)
    }
  }
}
</script>
