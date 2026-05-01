export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type MaterialStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'
export type PickupStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
export type PickupType = 'NORMAL' | 'EMERGENCY' | 'REPLACEMENT'

export interface Material {
  id: string
  materialCode: string
  barcode: string
  name: string
  category: string
  unit: string
  stock: number
  minStock: number
  status: MaterialStatus
  description?: string
  createdAt: Date
  updatedAt: Date
}

export interface Employee {
  id: string
  employeeId: string
  name: string
  department: string
  position?: string
  isActive: boolean
}

export interface BOMItem {
  id: string
  bomId: string
  materialId: string
  quantity: number
  sequence?: number
  material?: Material
}

export interface BOM {
  id: string
  bomCode: string
  productName: string
  description?: string
  isActive: boolean
  items?: BOMItem[]
}

export interface PickupItem {
  id: string
  pickupId: string
  materialId: string
  requestedQty: number
  approvedQty?: number
  actualIssuedQty?: number
  returnedQty: number
  unit: string
  price?: number
  remark?: string
  material?: Material
}

export interface PickupOrder {
  id: string
  orderNo: string
  type: PickupType
  status: PickupStatus
  employeeId: string
  bomId?: string
  totalQuantity: number
  actualQuantity?: number
  remark?: string
  exceptionNote?: string
  approvedBy?: string
  approvedAt?: Date
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
  employee?: Employee
  bom?: BOM
  items?: PickupItem[]
}

export interface UnusualRecord {
  id: string
  type: string
  description: string
  materialId?: string
  pickupId?: string
  operatorId?: string
  data?: Record<string, any>
  isHandled: boolean
  handledBy?: string
  handledAt?: Date
  handleNote?: string
  createdAt: Date
  material?: Material
  operator?: Employee
}

export interface MaterialLossAnalysis {
  materialId: string
  materialName: string
  category: string
  totalRequested: number
  totalIssued: number
  totalReturned: number
  lossQty: number
  lossRate: number
  period: string
}

export interface EmployeeLossAnalysis {
  employeeId: string
  employeeName: string
  department: string
  totalPickups: number
  totalLossRate: number
  unusualCount: number
}

export interface DateRangeFilter {
  startDate: string
  endDate: string
}

export interface PickupFilter extends DateRangeFilter {
  status?: PickupStatus[]
  employeeId?: string
  type?: PickupType[]
  search?: string
}

export interface PickupCreateRequest {
  employeeId: string
  type?: PickupType
  bomId?: string
  remark?: string
  items: PickupItemCreateRequest[]
}

export interface PickupItemCreateRequest {
  materialId: string
  requestedQty: number
  unit: string
  remark?: string
}

export const PICKUP_STATUS_CONFIG: Record<PickupStatus, { label: string; color: string; variant: string }> = {
  DRAFT: { label: '草稿', color: '#94a3b8', variant: 'secondary' },
  PENDING_APPROVAL: { label: '待审批', color: '#f59e0b', variant: 'warning' },
  APPROVED: { label: '已批准', color: '#3b82f6', variant: 'primary' },
  REJECTED: { label: '已拒绝', color: '#ef4444', variant: 'danger' },
  IN_PROGRESS: { label: '进行中', color: '#8b5cf6', variant: 'info' },
  COMPLETED: { label: '已完成', color: '#10b981', variant: 'success' },
  CANCELLED: { label: '已取消', color: '#6b7280', variant: 'secondary' }
}

export const PICKUP_TYPE_CONFIG: Record<PickupType, { label: string; color: string }> = {
  NORMAL: { label: '正常领料', color: '#3b82f6' },
  EMERGENCY: { label: '紧急领料', color: '#ef4444' },
  REPLACEMENT: { label: '补料', color: '#10b981' }
}

export const MATERIAL_STATUS_CONFIG: Record<MaterialStatus, { label: string; color: string }> = {
  IN_STOCK: { label: '库存充足', color: '#10b981' },
  LOW_STOCK: { label: '库存不足', color: '#f59e0b' },
  OUT_OF_STOCK: { label: '缺货', color: '#ef4444' }
}
