export type ScrapStatus = 'ACTIVE' | 'INACTIVE'
export type SettlementStatus = 'DRAFT' | 'CONFIRMED' | 'PAID' | 'CANCELLED'

export interface ScrapCategory {
  id: string
  name: string
  code: string
  unit: string
  description?: string
  status: ScrapStatus
  displayOrder: number
  createdAt: string
  updatedAt: string
}

export interface RebateRule {
  id: string
  priceConfigId: string
  minWeight: number
  maxWeight?: number
  rebateAmount: number
  rebateType: string
  createdAt: string
}

export interface PriceConfig {
  id: string
  categoryId: string
  basePrice: number
  effectiveDate: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  category?: ScrapCategory
  rebateRules?: RebateRule[]
}

export interface WeighingRecord {
  id: string
  recordNo: string
  categoryId: string
  priceConfigId?: string
  vehicleNo?: string
  driverName?: string
  tareWeight: number
  grossWeight: number
  netWeight: number
  unitPrice: number
  totalAmount: number
  rebateAmount: number
  finalAmount: number
  weighingTime: string
  operatorName?: string
  notes?: string
  status: string
  createdAt: string
  updatedAt: string
  category?: ScrapCategory
  priceConfig?: PriceConfig
}

export interface Settlement {
  id: string
  settlementNo: string
  recordId: string
  customerName?: string
  customerPhone?: string
  idCardNo?: string
  bankName?: string
  bankAccount?: string
  totalWeight: number
  totalAmount: number
  rebateAmount: number
  finalAmount: number
  paymentMethod: string
  status: SettlementStatus
  settlementTime?: string
  operatorName?: string
  notes?: string
  createdAt: string
  updatedAt: string
  weighingRecord?: WeighingRecord
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PriceConfigWithCategory extends PriceConfig {
  category: ScrapCategory
  rebateRules: RebateRule[]
}

export interface WeighingRecordWithDetails extends WeighingRecord {
  category: ScrapCategory
  settlements?: Settlement[]
}

export interface SettlementWithRecord extends Settlement {
  weighingRecord: WeighingRecord & {
    category: ScrapCategory
  }
}
