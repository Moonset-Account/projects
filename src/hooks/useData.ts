import { useState, useEffect, useCallback } from 'react'
import { dbManager } from '@/lib/database'
import type {
  Technician,
  Customer,
  Vehicle,
  FaultCategory,
  FaultItem,
  Part,
  WorkOrderStatus,
  WorkOrder,
  WorkOrderItem,
  WorkOrderPart,
  Notification,
} from '@/types'

export function useTechnicians() {
  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchTechnicians = useCallback(() => {
    try {
      const result = dbManager.execute<Technician>('SELECT * FROM technicians')
      if (result.success && result.data) {
        setTechnicians(
          result.data.map((t) => ({
            ...t,
            skills: t.skills ? JSON.parse(t.skills as unknown as string) : [],
          }))
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch technicians'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchTechnicians()
    }
  }, [fetchTechnicians])

  return { technicians, loading, error, refetch: fetchTechnicians }
}

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchCustomers = useCallback(() => {
    try {
      const result = dbManager.execute<Customer>('SELECT * FROM customers')
      if (result.success && result.data) {
        setCustomers(result.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch customers'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchCustomers()
    }
  }, [fetchCustomers])

  return { customers, loading, error, refetch: fetchCustomers }
}

export function useVehicles(customerId?: string) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchVehicles = useCallback(() => {
    try {
      let sql = 'SELECT * FROM vehicles'
      const params: (string | number | boolean | null)[] = []
      if (customerId) {
        sql += ' WHERE customerId = ?'
        params.push(customerId)
      }
      const result = dbManager.execute<Vehicle>(sql, params)
      if (result.success && result.data) {
        setVehicles(result.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch vehicles'))
    } finally {
      setLoading(false)
    }
  }, [customerId])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchVehicles()
    }
  }, [fetchVehicles])

  return { vehicles, loading, error, refetch: fetchVehicles }
}

export function useFaultCategories() {
  const [categories, setCategories] = useState<FaultCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchCategories = useCallback(() => {
    try {
      const categoriesResult = dbManager.execute<FaultCategory>('SELECT * FROM fault_categories')
      const itemsResult = dbManager.execute<FaultItem>('SELECT * FROM fault_items')

      if (categoriesResult.success && categoriesResult.data && itemsResult.success && itemsResult.data) {
        const mapped = categoriesResult.data.map((cat) => ({
          ...cat,
          faults: itemsResult.data!.filter((item) => item.categoryId === cat.id),
        }))
        setCategories(mapped)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch fault categories'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchCategories()
    }
  }, [fetchCategories])

  return { categories, loading, error, refetch: fetchCategories }
}

export function useParts() {
  const [parts, setParts] = useState<Part[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchParts = useCallback(() => {
    try {
      const result = dbManager.execute<Part>('SELECT * FROM parts')
      if (result.success && result.data) {
        setParts(result.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch parts'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchParts()
    }
  }, [fetchParts])

  return { parts, loading, error, refetch: fetchParts }
}

export function useLowStockParts() {
  const [parts, setParts] = useState<Part[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLowStock = useCallback(() => {
    try {
      const result = dbManager.execute<Part>('SELECT * FROM parts WHERE stockQuantity < minStock')
      if (result.success && result.data) {
        setParts(result.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchLowStock()
    }
  }, [fetchLowStock])

  return { parts, loading, refetch: fetchLowStock }
}

export function useWorkOrderStatuses() {
  const [statuses, setStatuses] = useState<WorkOrderStatus[]>([])
  const [loading, setLoading] = useState(true)

  const fetchStatuses = useCallback(() => {
    try {
      const result = dbManager.execute<WorkOrderStatus>('SELECT * FROM work_order_statuses ORDER BY "order"')
      if (result.success && result.data) {
        setStatuses(result.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchStatuses()
    }
  }, [fetchStatuses])

  return { statuses, loading, refetch: fetchStatuses }
}

export function useWorkOrders(statusId?: string) {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchWorkOrders = useCallback(() => {
    try {
      let sql = 'SELECT * FROM work_orders'
      const params: (string | number | boolean | null)[] = []
      if (statusId) {
        sql += ' WHERE statusId = ?'
        params.push(statusId)
      }
      sql += ' ORDER BY createdAt DESC'
      const result = dbManager.execute<WorkOrder>(sql, params)
      if (result.success && result.data) {
        setWorkOrders(result.data)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch work orders'))
    } finally {
      setLoading(false)
    }
  }, [statusId])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchWorkOrders()
    }
  }, [fetchWorkOrders])

  return { workOrders, loading, error, refetch: fetchWorkOrders }
}

export function useWorkOrderItems(workOrderId: string) {
  const [items, setItems] = useState<WorkOrderItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchItems = useCallback(() => {
    try {
      const result = dbManager.execute<WorkOrderItem>(
        'SELECT * FROM work_order_items WHERE workOrderId = ?',
        [workOrderId]
      )
      if (result.success && result.data) {
        setItems(result.data)
      }
    } finally {
      setLoading(false)
    }
  }, [workOrderId])

  useEffect(() => {
    if (dbManager.isReady() && workOrderId) {
      fetchItems()
    }
  }, [fetchItems, workOrderId])

  return { items, loading, refetch: fetchItems }
}

export function useWorkOrderParts(workOrderId: string) {
  const [parts, setParts] = useState<WorkOrderPart[]>([])
  const [loading, setLoading] = useState(true)

  const fetchParts = useCallback(() => {
    try {
      const result = dbManager.execute<WorkOrderPart>(
        'SELECT * FROM work_order_parts WHERE workOrderId = ?',
        [workOrderId]
      )
      if (result.success && result.data) {
        setParts(result.data)
      }
    } finally {
      setLoading(false)
    }
  }, [workOrderId])

  useEffect(() => {
    if (dbManager.isReady() && workOrderId) {
      fetchParts()
    }
  }, [fetchParts, workOrderId])

  return { parts, loading, refetch: fetchParts }
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = useCallback(() => {
    try {
      const result = dbManager.execute<Notification>(
        'SELECT * FROM notifications ORDER BY createdAt DESC'
      )
      if (result.success && result.data) {
        setNotifications(result.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dbManager.isReady()) {
      fetchNotifications()
    }
  }, [fetchNotifications])

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return { notifications, unreadCount, loading, refetch: fetchNotifications }
}
