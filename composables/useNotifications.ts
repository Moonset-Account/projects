import type { Notification, CreateNotificationInput } from '~/types'

export const useNotifications = () => {
  const notifications = ref<Notification[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchNotifications = async (orderId?: string) => {
    loading.value = true
    error.value = null
    
    try {
      const queryParams = new URLSearchParams()
      if (orderId) queryParams.append('orderId', orderId)
      
      const response = await $fetch(`/api/notifications?${queryParams.toString()}`)
      
      if (response.success) {
        notifications.value = response.data
      } else {
        error.value = response.error || '获取通知列表失败'
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('获取通知列表失败:', e)
    } finally {
      loading.value = false
    }
  }

  const createNotification = async (input: CreateNotificationInput) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await $fetch('/api/notifications', {
        method: 'POST',
        body: input
      })
      
      if (response.success) {
        notifications.value.unshift(response.data)
        return response.data
      } else {
        error.value = response.error || '创建通知失败'
        return null
      }
    } catch (e) {
      error.value = '网络请求失败'
      console.error('创建通知失败:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const sendPickupNotification = async (orderId: string, customerPhone: string, customerName: string) => {
    const message = `尊敬的${customerName}先生/女士，您的订单已完成，可以前来取件了。如有疑问请联系我们。`
    
    return await createNotification({
      orderId,
      type: 'PICKUP_READY',
      method: 'SMS',
      recipient: customerPhone,
      message
    })
  }

  const getNotificationTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      PICKUP_READY: '取件提醒',
      ORDER_COMPLETED: '订单完成',
      REMINDER: '催提提醒',
      CUSTOM: '自定义通知'
    }
    return labels[type] || type
  }

  const getMethodLabel = (method: string): string => {
    const labels: Record<string, string> = {
      SMS: '短信',
      WECHAT: '微信',
      PHONE: '电话',
      EMAIL: '邮件'
    }
    return labels[method] || method
  }

  return {
    notifications,
    loading,
    error,
    fetchNotifications,
    createNotification,
    sendPickupNotification,
    getNotificationTypeLabel,
    getMethodLabel
  }
}
