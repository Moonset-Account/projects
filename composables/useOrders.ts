import type { Order, CreateOrderInput, UpdateOrderInput, OrderStatus, Priority } from '~/types'

export const useOrders = () => {
  const orders = ref<Order[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchOrders = async (status?: OrderStatus, search?: string) => {
    loading.value = true
    error.value = null
    
    try {
      const queryParams = new URLSearchParams()
      if (status) queryParams.append('status', status)
      if (search) queryParams.append('search', search)
      
      const response = await $fetch(`/api/orders?${queryParams.toString()}`)
      
      if (response.success) {
        orders.value = response.data
      } else {
        error.value = response.error || '获取订单列表失败'
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('获取订单列表失败:', e)
    } finally {
      loading.value = false
    }
  }

  const createOrder = async (input: CreateOrderInput) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await $fetch('/api/orders', {
        method: 'POST',
        body: input
      })
      
      if (response.success) {
        orders.value.push(response.data)
        return response.data
      } else {
        error.value = response.error || '创建订单失败'
        return null
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('创建订单失败:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const updateOrder = async (id: string, input: UpdateOrderInput) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await $fetch(`/api/orders/${id}`, {
        method: 'PUT',
        body: input
      })
      
      if (response.success) {
        const index = orders.value.findIndex(o => o.id === id)
        if (index !== -1) {
          orders.value[index] = response.data
        }
        return response.data
      } else {
        error.value = response.error || '更新订单失败'
        return null
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('更新订单失败:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const reorderOrder = async (orderId: string, newPosition: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await $fetch('/api/orders/reorder', {
        method: 'POST',
        body: { orderId, newPosition }
      })
      
      if (response.success) {
        return response.data
      } else {
        error.value = response.error || '重新排序失败'
        return null
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('重新排序失败:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const getOrderById = async (id: string) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await $fetch(`/api/orders/${id}`)
      
      if (response.success) {
        return response.data
      } else {
        error.value = response.error || '获取订单详情失败'
        return null
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('获取订单详情失败:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const getStatusLabel = (status: OrderStatus): string => {
    const labels: Record<OrderStatus, string> = {
      PENDING: '待生产',
      IN_PRODUCTION: '生产中',
      COMPLETED: '已完成',
      READY_FOR_PICKUP: '待取件',
      PICKED_UP: '已取件'
    }
    return labels[status] || status
  }

  const getStatusColor = (status: OrderStatus): string => {
    const colors: Record<OrderStatus, string> = {
      PENDING: 'bg-gray-100 text-gray-800',
      IN_PRODUCTION: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      READY_FOR_PICKUP: 'bg-yellow-100 text-yellow-800',
      PICKED_UP: 'bg-gray-100 text-gray-500'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityLabel = (priority: Priority): string => {
    const labels: Record<Priority, string> = {
      LOW: '低',
      NORMAL: '普通',
      HIGH: '高',
      URGENT: '加急'
    }
    return labels[priority] || priority
  }

  const getPriorityColor = (priority: Priority): string => {
    const colors: Record<Priority, string> = {
      LOW: 'bg-gray-100 text-gray-600',
      NORMAL: 'bg-green-100 text-green-700',
      HIGH: 'bg-orange-100 text-orange-700',
      URGENT: 'bg-red-100 text-red-700'
    }
    return colors[priority] || 'bg-gray-100 text-gray-600'
  }

  return {
    orders,
    loading,
    error,
    fetchOrders,
    createOrder,
    updateOrder,
    reorderOrder,
    getOrderById,
    getStatusLabel,
    getStatusColor,
    getPriorityLabel,
    getPriorityColor
  }
}
