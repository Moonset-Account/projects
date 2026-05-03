// ==================== 订阅管理相关类型 ====================

export interface Customer {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriptionPlan {
  id?: number;
  name: string;
  description: string;
  price: number;
  frequency: 'weekly' | 'biweekly' | 'monthly';
  durationDays: number;
  flowerCount: number;
  imageUrl?: string;
  features: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomerSubscription {
  id?: number;
  customerId: number;
  planId: number;
  addressId: number;
  startDate: Date;
  endDate?: Date;
  status: 'active' | 'paused' | 'cancelled' | 'completed';
  nextDeliveryDate: Date;
  deliveryDay: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  id?: number;
  customerId: number;
  label: string;
  recipientName: string;
  recipientPhone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
  routeGroup?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PauseRecord {
  id?: number;
  subscriptionId: number;
  startDate: Date;
  endDate?: Date;
  reason: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Anniversary {
  id?: number;
  customerId: number;
  title: string;
  date: Date;
  reminderDaysBefore: number;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DeliveryCalendar {
  id?: number;
  date: Date;
  subscriptionId: number;
  customerId: number;
  addressId: number;
  status: 'scheduled' | 'in_transit' | 'delivered' | 'cancelled';
  deliveredAt?: Date;
  notes?: string;
  routeGroup?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== 花材管理相关类型 ====================

export interface FlowerMaterial {
  id?: number;
  name: string;
  category: string;
  unit: string;
  shelfLifeDays: number;
  warningDays: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseBatch {
  id?: number;
  batchNumber: string;
  materialId: number;
  supplier: string;
  purchaseDate: Date;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  receivedDate: Date;
  expiryDate: Date;
  warehouseLocation: string;
  status: 'active' | 'partially_used' | 'depleted' | 'expired';
  currentStock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WastageRecord {
  id?: number;
  batchId: number;
  materialId: number;
  quantity: number;
  wastageDate: Date;
  reason: string;
  reasonCategory: 'natural' | 'damage' | 'expired' | 'quality' | 'other';
  unitCost: number;
  totalCost: number;
  notes?: string;
  createdAt: Date;
}

export interface PurchaseSuggestion {
  id?: number;
  materialId: number;
  suggestedQuantity: number;
  reason: string;
  urgency: 'low' | 'medium' | 'high';
  isActioned: boolean;
  generatedAt: Date;
  actionedAt?: Date;
}

// ==================== 路由管理相关类型 ====================

export interface RouteGroup {
  id?: number;
  name: string;
  description?: string;
  color: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}
