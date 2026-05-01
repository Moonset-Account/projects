export interface SKU {
  id: string;
  skuCode: string;
  name: string;
  description: string | null;
  unit: string;
  leadTime: number;
  safetyStock: number;
  minOrderQty: number;
  price: number;
  cost: number;
  category: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  location: string | null;
  type: string;
  isActive: boolean;
}

export interface SKUInventory {
  id: string;
  skuId: string;
  warehouseId: string;
  availableQty: number;
  reservedQty: number;
  inboundQty: number;
  lastUpdated: string;
  warehouse: Warehouse;
}

export interface SalesData {
  id: string;
  skuId: string;
  date: string;
  quantitySold: number;
  revenue: number;
  avgPrice: number;
  ordersCount: number;
  visitorsCount: number | null;
  conversionRate: number | null;
  isPromotionDay: boolean;
}

export interface ShipmentNode {
  id: string;
  shipmentId: string;
  nodeType: string;
  location: string | null;
  timestamp: string;
  status: string;
  description: string | null;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface Shipment {
  id: string;
  skuId: string;
  shipmentNumber: string;
  status: string;
  quantity: number;
  shippedDate: string | null;
  estimatedArrival: string | null;
  actualArrival: string | null;
  origin: string | null;
  destination: string | null;
  logisticsProvider: string | null;
  trackingNumber: string | null;
  shippingCost: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  sku: SKU;
  nodes: ShipmentNode[];
}

export interface RestockRecommendation {
  id: string;
  skuId: string;
  recommendationDate: string;
  recommendedQty: number;
  reason: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  currentStock: number;
  inTransitQty: number;
  avgDailySales: number;
  daysOfStock: number;
  estimatedOutOfStockDate: string | null;
  isActioned: boolean;
  actionedAt: string | null;
  actionedBy: string | null;
  createdAt: string;
  sku: SKU;
}

export interface SalesTrendData {
  date: string;
  quantitySold: number;
  revenue: number;
  ordersCount: number;
  skuCode?: string;
}

export interface RiskLevelData {
  skuCode: string;
  skuName: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  daysOfStock: number;
  currentStock: number;
  inTransitQty: number;
  avgDailySales: number;
  recommendedQty: number;
}

export type TimeRange = '7d' | '14d' | '30d' | '60d' | '90d';
export type WarehouseFilter = string | 'all';
