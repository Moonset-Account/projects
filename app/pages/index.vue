<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">生产队列</h2>
        <p class="text-gray-500 mt-1">管理订单规格录入、优先级排序和生产状态</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="relative">
          <input 
            v-model="searchQuery"
            @input="handleSearch"
            type="text"
            placeholder="搜索订单号、客户名..."
            class="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
        <select 
          v-model="statusFilter"
          @change="fetchOrdersByStatus"
          class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">全部状态</option>
          <option value="PENDING">待生产</option>
          <option value="IN_PRODUCTION">生产中</option>
          <option value="COMPLETED">已完成</option>
        </select>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-1">
        <OrderForm @submit="handleCreateOrder" />
      </div>

      <div class="lg:col-span-2">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200">
          <div class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
            <h3 class="text-lg font-medium text-gray-900">待处理订单</h3>
            <div class="flex items-center gap-4 text-sm text-gray-500">
              <span>待生产: {{ pendingCount }}</span>
              <span>生产中: {{ inProductionCount }}</span>
              <span>已完成: {{ completedCount }}</span>
            </div>
          </div>

          <div class="p-4">
            <LoadingSpinner v-if="loading" message="加载订单中..." />
            
            <ErrorState 
              v-else-if="error"
              title="加载失败"
              :message="error"
              @retry="retryFetch"
            />
            
            <EmptyState 
              v-else-if="orders.length === 0"
              title="暂无订单"
              description="没有找到符合条件的订单，请尝试调整筛选条件或创建新订单"
            />
            
            <div v-else class="space-y-4">
              <OrderCard 
                v-for="order in orders" 
                :key="order.id"
                :order="order"
                @start-production="handleStartProduction"
                @complete-order="handleCompleteOrder"
                @ready-for-pickup="handleReadyForPickup"
                @drag-start="handleDragStart"
                @drag-end="handleDragEnd"
                @drop="handleDrop"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="draggedOrderId" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">调整优先级</h3>
        <p class="text-gray-600 mb-4">
          正在移动订单 <span class="font-mono">{{ draggedOrder?.orderNumber }}</span>
        </p>
        <div class="flex justify-end space-x-3">
          <button 
            @click="cancelDrag"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Order, CreateOrderInput, OrderStatus } from '~/types'

const { orders, loading, error, fetchOrders, createOrder, updateOrder, reorderOrder } = useOrders()

const searchQuery = ref('')
const statusFilter = ref('')
const draggedOrderId = ref<string | null>(null)
const searchTimeout = ref<NodeJS.Timeout | null>(null)

const pendingCount = computed(() => orders.value.filter(o => o.status === 'PENDING').length)
const inProductionCount = computed(() => orders.value.filter(o => o.status === 'IN_PRODUCTION').length)
const completedCount = computed(() => orders.value.filter(o => o.status === 'COMPLETED').length)

const draggedOrder = computed(() => orders.value.find(o => o.id === draggedOrderId.value))

const loadOrders = async () => {
  const status = statusFilter.value ? (statusFilter.value as OrderStatus) : undefined
  await fetchOrders(status, searchQuery.value || undefined)
}

const fetchOrdersByStatus = () => {
  loadOrders()
}

const handleSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
  searchTimeout.value = setTimeout(() => {
    loadOrders()
  }, 300)
}

const retryFetch = () => {
  loadOrders()
}

const handleCreateOrder = async (form: CreateOrderInput) => {
  const result = await createOrder(form)
  if (result) {
    loadOrders()
  }
}

const handleStartProduction = async (order: Order) => {
  await updateOrder(order.id, { status: 'IN_PRODUCTION' as OrderStatus })
  loadOrders()
}

const handleCompleteOrder = async (order: Order) => {
  await updateOrder(order.id, { status: 'COMPLETED' as OrderStatus })
  loadOrders()
}

const handleReadyForPickup = async (order: Order) => {
  await updateOrder(order.id, { status: 'READY_FOR_PICKUP' as OrderStatus })
  loadOrders()
}

const handleDragStart = (orderId: string) => {
  draggedOrderId.value = orderId
}

const handleDragEnd = () => {
  draggedOrderId.value = null
}

const handleDrop = async (targetOrderId: string) => {
  if (!draggedOrderId.value || draggedOrderId.value === targetOrderId) {
    return
  }

  const targetOrder = orders.value.find(o => o.id === targetOrderId)
  if (!targetOrder) {
    return
  }

  const newPosition = targetOrder.queuePosition
  await reorderOrder(draggedOrderId.value, newPosition)
  draggedOrderId.value = null
  loadOrders()
}

const cancelDrag = () => {
  draggedOrderId.value = null
}

onMounted(() => {
  loadOrders()
})
</script>
