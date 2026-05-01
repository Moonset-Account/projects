export interface Material {
  id: string;
  name: string;
  category: 'milk' | 'coffee_bean' | 'other';
  unit: string;
  unitPrice: number;
  defaultShelfLifeDays: number;
  createdAt: Date;
}

export interface InventoryBatch {
  id: string;
  materialId: string;
  material: Material;
  batchNumber: string;
  quantity: number;
  remainingQuantity: number;
  purchaseDate: Date;
  expiryDate: Date;
  unitPrice: number;
  status: 'fresh' | 'warning' | 'critical' | 'expired';
  createdAt: Date;
}

export interface WasteRecord {
  id: string;
  batchId: string;
  batch: InventoryBatch;
  materialId: string;
  material: Material;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  reason: 'overripe' | 'spoiled' | 'mistake' | 'other';
  reasonDescription?: string;
  wasteDate: Date;
  createdAt: Date;
}

export interface InventoryLog {
  id: string;
  batchId: string;
  type: 'stock_in' | 'stock_out' | 'waste' | 'adjustment';
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  description?: string;
  createdAt: Date;
}

export type ViewMode = 'list' | 'fifo';

export type SortBy = 'expiry' | 'batch' | 'quantity';

export interface DailyStats {
  date: Date;
  totalWaste: number;
  totalCost: number;
  materialBreakdown: {
    materialId: string;
    materialName: string;
    quantity: number;
    cost: number;
  }[];
  reasonBreakdown: {
    reason: string;
    count: number;
    cost: number;
  }[];
}

export interface PurchaseSuggestion {
  materialId: string;
  materialName: string;
  currentStock: number;
  avgDailyUsage: number;
  daysUntilStockout: number;
  suggestedQuantity: number;
  urgency: 'low' | 'medium' | 'high';
}
