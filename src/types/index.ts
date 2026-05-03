export interface Technician {
  id: string
  name: string
  avatar?: string
  status: 'available' | 'busy' | 'off'
  skills: string[]
}

export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
}

export interface Vehicle {
  id: string
  customerId: string
  brand: string
  model: string
  year: number
  color: string
  frameNumber?: string
  notes?: string
  lastMaintenanceDate?: string
}

export interface FaultCategory {
  id: string
  name: string
  icon: string
  faults: FaultItem[]
}

export interface FaultItem {
  id: string
  name: string
  defaultPrice: number
  estimatedHours: number
  categoryId: string
}

export interface Part {
  id: string
  name: string
  sku: string
  category: string
  unit: string
  costPrice: number
  sellingPrice: number
  stockQuantity: number
  minStock: number
  supplier?: string
  imageUrl?: string
}

export interface WorkOrderStatus {
  id: string
  name: string
  color: string
  order: number
  isDefault: boolean
  isFinal: boolean
}

export interface WorkOrder {
  id: string
  orderNumber: string
  customerId: string
  vehicleId: string
  technicianId: string
  statusId: string
  createdAt: string
  updatedAt: string
  estimatedCompletionDate?: string
  actualCompletionDate?: string
  description: string
  customerNotes?: string
  internalNotes?: string
  totalAmount: number
  isPaid: boolean
  customerConfirmed: boolean
  confirmedAt?: string
  confirmedBy?: string
}

export interface WorkOrderItem {
  id: string
  workOrderId: string
  faultItemId?: string
  faultName: string
  categoryName: string
  price: number
  quantity: number
  estimatedHours: number
  actualHours?: number
  notes?: string
  isCompleted: boolean
  completedAt?: string
}

export interface WorkOrderPart {
  id: string
  workOrderId: string
  partId: string
  partName: string
  sku: string
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
  isConsumed: boolean
  consumedAt?: string
}

export interface PhotoAnnotation {
  id: string
  workOrderId: string
  imageUrl: string
  annotations: Annotation[]
  createdAt: string
  createdBy: string
}

export interface Annotation {
  id: string
  x: number
  y: number
  text: string
  color: string
}

export interface Schedule {
  id: string
  technicianId: string
  date: string
  shift: 'morning' | 'afternoon' | 'full' | 'off'
  notes?: string
}

export interface Notification {
  id: string
  type: 'low_stock' | 'work_order' | 'completion' | 'system'
  title: string
  message: string
  isRead: boolean
  createdAt: string
  relatedId?: string
}

export interface QueryResult<T = unknown> {
  success: boolean
  data?: T[]
  error?: string
  rowsAffected?: number
  lastInsertRowid?: number
}
