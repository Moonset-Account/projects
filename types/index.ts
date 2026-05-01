export enum OrderStatus {
  PENDING = 'PENDING',
  IN_PRODUCTION = 'IN_PRODUCTION',
  COMPLETED = 'COMPLETED',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  PICKED_UP = 'PICKED_UP'
}

export enum Priority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone?: string
  width: number
  height: number
  unit: string
  quantity: number
  material?: string
  processTags: string[]
  isUrgent: boolean
  priority: Priority
  status: OrderStatus
  queuePosition: number
  notes?: string
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
  pickedUpAt?: Date
}

export interface Notification {
  id: string
  orderId: string
  type: string
  sentAt: Date
  method: string
  recipient: string
  message?: string
  isDelivered: boolean
}

export interface CreateOrderInput {
  customerName: string
  customerPhone?: string
  width: number
  height: number
  unit?: string
  quantity?: number
  material?: string
  processTags: string[]
  isUrgent?: boolean
  priority?: Priority
  notes?: string
}

export interface UpdateOrderInput {
  customerName?: string
  customerPhone?: string
  width?: number
  height?: number
  unit?: string
  quantity?: number
  material?: string
  processTags?: string[]
  isUrgent?: boolean
  priority?: Priority
  status?: OrderStatus
  queuePosition?: number
  notes?: string
  completedAt?: Date
  pickedUpAt?: Date
}

export interface CreateNotificationInput {
  orderId: string
  type: string
  method: string
  recipient: string
  message?: string
}
