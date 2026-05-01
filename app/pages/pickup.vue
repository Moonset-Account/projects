<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">取货管理</h2>
        <p class="text-gray-500 mt-1">扫码入库、订单检索和取货通知管理</p>
      </div>
      <div class="flex items-center gap-3">
        <button 
          @click="openScanner"
          class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          扫码入库
        </button>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div class="flex items-center gap-4">
        <div class="relative flex-1">
          <input 
            v-model="searchQuery"
            @input="handleSearch"
            @keyup.enter="handleSearchSubmit"
            type="text"
            placeholder="输入订单号、客户名或扫码结果进行搜索..."
            class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
          />
          <svg class="w-6 h-6 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
        <button 
          @click="handleSearchSubmit"
          class="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          搜索
        </button>
      </div>
      
      <div v-if="searchResult" class="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div class="flex justify-between items-start">
          <div>
            <div class="flex items-center gap-3">
              <span class="font-mono text-lg font-bold text-blue-800">{{ searchResult.orderNumber }}</span>
              <StatusBadge :status="searchResult.status" />
              <PriorityBadge :priority="searchResult.priority" />
              <span v-if="searchResult.isUrgent" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                🔥 加急
              </span>
            </div>
            <div class="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span class="text-gray-500">客户：</span>
                <span class="font-medium">{{ searchResult.customerName }}</span>
              </div>
              <div>
                <span class="text-gray-500">电话：</span>
                <span class="font-medium">{{ searchResult.customerPhone || '未提供' }}</span>
              </div>
              <div>
                <span class="text-gray-500">尺寸：</span>
                <span class="font-medium">{{ searchResult.width }} × {{ searchResult.height }} {{ searchResult.unit }}</span>
              </div>
              <div>
                <span class="text-gray-500">数量：</span>
                <span class="font-medium">{{ searchResult.quantity }} 份</span>
              </div>
            </div>
            <div v-if="searchResult.processTags.length > 0" class="mt-2 flex flex-wrap gap-2">
              <span 
                v-for="tag in searchResult.processTags" 
                :key="tag"
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <button 
              v-if="searchResult.status === 'COMPLETED'"
              @click="handleReadyForPickup(searchResult)"
              class="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors text-sm"
            >
              标记待取件
            </button>
            <button 
              v-if="searchResult.status === 'READY_FOR_PICKUP'"
              @click="handleSendNotification(searchResult)"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            >
              发送取件通知
            </button>
            <button 
              v-if="searchResult.status === 'READY_FOR_PICKUP'"
              @click="handlePickedUp(searchResult)"
              class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
            >
              确认取件
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <h3 class="text-lg font-medium text-gray-900">待取件列表</h3>
          <span class="text-sm text-gray-500">
            共 {{ readyForPickupCount }} 个订单
          </span>
        </div>

        <div class="p-4 max-h-96 overflow-y-auto">
          <LoadingSpinner v-if="loading" message="加载中..." />
          
          <ErrorState 
            v-else-if="error"
            title="加载失败"
            :message="error"
            @retry="retryFetch"
          />
          
          <EmptyState 
            v-else-if="readyForPickupOrders.length === 0"
            title="暂无待取件"
            description="当前没有等待取件的订单"
          />
          
          <div v-else class="space-y-3">
            <div 
              v-for="order in readyForPickupOrders" 
              :key="order.id"
              class="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              @click="searchQuery = order.orderNumber; handleSearchSubmit()"
            >
              <div class="flex justify-between items-start">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-sm font-medium">{{ order.orderNumber }}</span>
                    <span v-if="order.isUrgent" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                      🔥
                    </span>
                  </div>
                  <p class="text-sm text-gray-600 mt-1">{{ order.customerName }}</p>
                  <p class="text-xs text-gray-400 mt-1">
                    尺寸: {{ order.width }} × {{ order.height }} {{ order.unit }} | 数量: {{ order.quantity }}份
                  </p>
                </div>
                <div class="flex flex-col gap-1">
                  <button 
                    @click.stop="handleSendNotification(order)"
                    class="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors"
                  >
                    发通知
                  </button>
                  <button 
                    @click.stop="handlePickedUp(order)"
                    class="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors"
                  >
                    取件
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <h3 class="text-lg font-medium text-gray-900">通知记录</h3>
          <button 
            @click="loadNotifications"
            class="text-sm text-blue-600 hover:text-blue-800"
          >
            刷新
          </button>
        </div>

        <div class="p-4 max-h-96 overflow-y-auto">
          <LoadingSpinner v-if="notificationsLoading" message="加载中..." />
          
          <ErrorState 
            v-else-if="notificationsError"
            title="加载失败"
            :message="notificationsError"
            @retry="loadNotifications"
          />
          
          <EmptyState 
            v-else-if="notifications.length === 0"
            title="暂无通知记录"
            description="还没有发送过取件通知"
          />
          
          <div v-else class="space-y-3">
            <div 
              v-for="notification in notifications" 
              :key="notification.id"
              class="p-3 border border-gray-200 rounded-lg"
            >
              <div class="flex justify-between items-start">
                <div>
                  <div class="flex items-center gap-2">
                    <span 
                      :class="[
                        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                        notification.isDelivered ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      ]"
                    >
                      {{ notification.isDelivered ? '已送达' : '待送达' }}
                    </span>
                    <span class="text-xs text-gray-500">
                      {{ getMethodLabel(notification.method) }}
                    </span>
                  </div>
                  <p class="text-sm font-medium mt-1">{{ getNotificationTypeLabel(notification.type) }}</p>
                  <p class="text-xs text-gray-500 mt-1">
                    订单: {{ notification.order?.orderNumber || '未知' }} | 接收人: {{ notification.recipient }}
                  </p>
                  <p v-if="notification.message" class="text-xs text-gray-600 mt-1 bg-gray-50 p-2 rounded">
                    {{ notification.message }}
                  </p>
                </div>
                <span class="text-xs text-gray-400">
                  {{ formatDate(notification.sentAt) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showScanner" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-lg w-full mx-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-medium text-gray-900">扫码入库</h3>
          <button 
            @click="closeScanner"
            class="text-gray-400 hover:text-gray-600"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1v-2a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1z"></path>
            </svg>
          </div>
          <p class="text-gray-600 mb-4">请将二维码或条形码对准扫描区域</p>
          <p class="text-sm text-gray-400 mb-6">或手动输入订单号</p>
          
          <input 
            v-model="scanInput"
            @keyup.enter="handleScanSubmit"
            type="text"
            placeholder="输入订单号后按回车"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center"
          />
          
          <button 
            @click="handleScanSubmit"
            class="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            搜索订单
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Order } from '~/types'

const { orders, loading, error, fetchOrders, updateOrder, getOrderById } = useOrders()
const { 
  notifications, 
  loading: notificationsLoading, 
  error: notificationsError, 
  fetchNotifications: loadNotifications, 
  sendPickupNotification,
  getNotificationTypeLabel,
  getMethodLabel
} = useNotifications()

const searchQuery = ref('')
const searchResult = ref<Order | null>(null)
const showScanner = ref(false)
const scanInput = ref('')
const searchTimeout = ref<NodeJS.Timeout | null>(null)

const readyForPickupOrders = computed(() => 
  orders.value.filter(o => o.status === 'READY_FOR_PICKUP')
)

const readyForPickupCount = computed(() => readyForPickupOrders.value.length)

const formatDate = (date: Date) => {
  const d = new Date(date)
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

const loadData = async () => {
  await Promise.all([
    fetchOrders(),
    loadNotifications()
  ])
}

const handleSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
  searchTimeout.value = setTimeout(() => {
    searchResult.value = null
  }, 300)
}

const handleSearchSubmit = async () => {
  if (!searchQuery.value.trim()) {
    searchResult.value = null
    return
  }

  const query = searchQuery.value.trim()
  
  const foundOrder = orders.value.find(o => 
    o.orderNumber.toLowerCase().includes(query.toLowerCase()) ||
    o.customerName.toLowerCase().includes(query.toLowerCase()) ||
    (o.customerPhone && o.customerPhone.includes(query))
  )

  if (foundOrder) {
    searchResult.value = foundOrder
  } else {
    const result = await getOrderById(query)
    searchResult.value = result
  }
}

const retryFetch = () => {
  loadData()
}

const openScanner = () => {
  showScanner.value = true
  scanInput.value = ''
}

const closeScanner = () => {
  showScanner.value = false
  scanInput.value = ''
}

const handleScanSubmit = () => {
  if (scanInput.value.trim()) {
    searchQuery.value = scanInput.value.trim()
    closeScanner()
    handleSearchSubmit()
  }
}

const handleReadyForPickup = async (order: Order) => {
  await updateOrder(order.id, { status: 'READY_FOR_PICKUP' })
  searchResult.value = null
  loadData()
}

const handleSendNotification = async (order: Order) => {
  if (!order.customerPhone) {
    alert('该订单没有留联系电话，无法发送通知')
    return
  }
  
  await sendPickupNotification(order.id, order.customerPhone, order.customerName)
  loadNotifications()
}

const handlePickedUp = async (order: Order) => {
  await updateOrder(order.id, { status: 'PICKED_UP' })
  searchResult.value = null
  loadData()
}

onMounted(() => {
  loadData()
})
</script>
