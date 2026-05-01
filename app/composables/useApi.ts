import dayjs from 'dayjs'
import type { Material, Employee, BOM, PickupOrder, MaterialStatus, PickupStatus, PickupType, ApiResponse, PaginatedResponse, MaterialLossAnalysis, EmployeeLossAnalysis, DateRangeFilter } from '~/app/types'

export const useApi = () => {
  const config = useRuntimeConfig()

  const request = async <T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> => {
    try {
      const response = await $fetch<ApiResponse<T>>(`/api${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers
        }
      })
      return response
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '请求失败'
      }
    }
  }

  const get = <T>(endpoint: string, query?: Record<string, any>) => request<T>(endpoint, {
    method: 'GET',
    query
  })

  const post = <T>(endpoint: string, body?: any) => request<T>(endpoint, {
    method: 'POST',
    body
  })

  const put = <T>(endpoint: string, body?: any) => request<T>(endpoint, {
    method: 'PUT',
    body
  })

  const del = <T>(endpoint: string) => request<T>(endpoint, {
    method: 'DELETE'
  })

  return { request, get, post, put, del }
}

export const useMaterials = () => {
  const api = useApi()
  const materials = ref<Material[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchMaterials = async (filters?: { category?: string; search?: string; status?: MaterialStatus[] }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<Material[]>('/materials', filters)
    
    if (result.success && result.data) {
      materials.value = result.data
    } else {
      error.value = result.error || '获取物料列表失败'
    }
    
    loading.value = false
    return result
  }

  const getMaterialByBarcode = async (barcode: string) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<Material>(`/materials/barcode/${barcode}`)
    
    loading.value = false
    return result
  }

  const getMaterialById = async (id: string) => {
    const result = await api.get<Material>(`/materials/${id}`)
    return result
  }

  return {
    materials,
    loading,
    error,
    fetchMaterials,
    getMaterialByBarcode,
    getMaterialById
  }
}

export const useEmployees = () => {
  const api = useApi()
  const employees = ref<Employee[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchEmployees = async (filters?: { department?: string; isActive?: boolean; search?: string }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<Employee[]>('/employees', filters)
    
    if (result.success && result.data) {
      employees.value = result.data
    } else {
      error.value = result.error || '获取员工列表失败'
    }
    
    loading.value = false
    return result
  }

  return {
    employees,
    loading,
    error,
    fetchEmployees
  }
}

export const useBOM = () => {
  const api = useApi()
  const boms = ref<BOM[]>([])
  const currentBOM = ref<BOM | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchBOMs = async (filters?: { search?: string; isActive?: boolean }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<BOM[]>('/boms', filters)
    
    if (result.success && result.data) {
      boms.value = result.data
    } else {
      error.value = result.error || '获取BOM列表失败'
    }
    
    loading.value = false
    return result
  }

  const getBOMById = async (id: string) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<BOM>(`/boms/${id}`)
    
    if (result.success && result.data) {
      currentBOM.value = result.data
    } else {
      error.value = result.error || '获取BOM详情失败'
    }
    
    loading.value = false
    return result
  }

  return {
    boms,
    currentBOM,
    loading,
    error,
    fetchBOMs,
    getBOMById
  }
}

export const usePickupOrders = () => {
  const api = useApi()
  const orders = ref<PickupOrder[]>([])
  const currentOrder = ref<PickupOrder | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({
    page: 1,
    pageSize: 20,
    total: 0
  })

  const fetchOrders = async (filters?: {
    status?: PickupStatus[]
    employeeId?: string
    type?: PickupType[]
    search?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<PaginatedResponse<PickupOrder>>('/pickups', {
      ...filters,
      page: filters?.page || pagination.value.page,
      pageSize: filters?.pageSize || pagination.value.pageSize
    })
    
    if (result.success && result.data) {
      orders.value = result.data.items
      pagination.value = {
        page: result.data.page,
        pageSize: result.data.pageSize,
        total: result.data.total
      }
    } else {
      error.value = result.error || '获取领料单列表失败'
    }
    
    loading.value = false
    return result
  }

  const getOrderById = async (id: string) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<PickupOrder>(`/pickups/${id}`)
    
    if (result.success && result.data) {
      currentOrder.value = result.data
    } else {
      error.value = result.error || '获取领料单详情失败'
    }
    
    loading.value = false
    return result
  }

  const createOrder = async (data: any) => {
    loading.value = true
    error.value = null
    
    const result = await api.post<PickupOrder>('/pickups', data)
    
    if (!result.success) {
      error.value = result.error || '创建领料单失败'
    }
    
    loading.value = false
    return result
  }

  const updateOrder = async (id: string, data: any) => {
    loading.value = true
    error.value = null
    
    const result = await api.put<PickupOrder>(`/pickups/${id}`, data)
    
    if (!result.success) {
      error.value = result.error || '更新领料单失败'
    }
    
    loading.value = false
    return result
  }

  const updateOrderStatus = async (id: string, status: PickupStatus, remark?: string) => {
    const result = await api.put(`/pickups/${id}/status`, { status, remark })
    return result
  }

  return {
    orders,
    currentOrder,
    loading,
    error,
    pagination,
    fetchOrders,
    getOrderById,
    createOrder,
    updateOrder,
    updateOrderStatus
  }
}

export const useAnalytics = () => {
  const api = useApi()
  const materialLossData = ref<MaterialLossAnalysis[]>([])
  const employeeLossData = ref<EmployeeLossAnalysis[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const getMaterialLossAnalysis = async (filters?: {
    category?: string
    startDate?: string
    endDate?: string
    materialId?: string
  }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<MaterialLossAnalysis[]>('/analytics/material-loss', filters)
    
    if (result.success && result.data) {
      materialLossData.value = result.data
    } else {
      error.value = result.error || '获取损耗分析数据失败'
    }
    
    loading.value = false
    return result
  }

  const getEmployeeLossAnalysis = async (filters?: {
    department?: string
    startDate?: string
    endDate?: string
  }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get<EmployeeLossAnalysis[]>('/analytics/employee-loss', filters)
    
    if (result.success && result.data) {
      employeeLossData.value = result.data
    } else {
      error.value = result.error || '获取员工损耗数据失败'
    }
    
    loading.value = false
    return result
  }

  const getDeadStockAnalysis = async (filters?: {
    daysOverdue?: number
    category?: string
  }) => {
    loading.value = true
    error.value = null
    
    const result = await api.get('/analytics/dead-stock', filters)
    
    loading.value = false
    return result
  }

  return {
    materialLossData,
    employeeLossData,
    loading,
    error,
    getMaterialLossAnalysis,
    getEmployeeLossAnalysis,
    getDeadStockAnalysis
  }
}

export const useDateRange = () => {
  const endDate = ref(dayjs().format('YYYY-MM-DD'))
  const startDate = ref(dayjs().subtract(30, 'day').format('YYYY-MM-DD'))

  const quickRanges = [
    { label: '今天', getValue: () => ({ start: dayjs().format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }) },
    { label: '近7天', getValue: () => ({ start: dayjs().subtract(7, 'day').format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }) },
    { label: '近30天', getValue: () => ({ start: dayjs().subtract(30, 'day').format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }) },
    { label: '本月', getValue: () => ({ start: dayjs().startOf('month').format('YYYY-MM-DD'), end: dayjs().endOf('month').format('YYYY-MM-DD') }) },
    { label: '上月', getValue: () => ({ start: dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'), end: dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD') }) }
  ]

  const setRange = (range: { start: string; end: string }) => {
    startDate.value = range.start
    endDate.value = range.end
  }

  const setQuickRange = (quickRange: typeof quickRanges[0]) => {
    const range = quickRange.getValue()
    setRange(range)
  }

  return {
    startDate,
    endDate,
    quickRanges,
    setRange,
    setQuickRange
  }
}
