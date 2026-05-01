import type { Material, InventoryBatch, WasteRecord, PurchaseSuggestion } from '../types';

export const mockMaterials: Material[] = [
  {
    id: 'mat_1',
    name: '全脂鲜牛奶',
    category: 'milk',
    unit: 'L',
    unitPrice: 15.00,
    defaultShelfLifeDays: 7,
    createdAt: new Date('2026-04-01'),
  },
  {
    id: 'mat_2',
    name: '低脂鲜牛奶',
    category: 'milk',
    unit: 'L',
    unitPrice: 16.50,
    defaultShelfLifeDays: 7,
    createdAt: new Date('2026-04-01'),
  },
  {
    id: 'mat_3',
    name: '阿拉比卡咖啡豆',
    category: 'coffee_bean',
    unit: 'kg',
    unitPrice: 85.00,
    defaultShelfLifeDays: 30,
    createdAt: new Date('2026-04-01'),
  },
  {
    id: 'mat_4',
    name: '罗布斯塔咖啡豆',
    category: 'coffee_bean',
    unit: 'kg',
    unitPrice: 65.00,
    defaultShelfLifeDays: 30,
    createdAt: new Date('2026-04-01'),
  },
  {
    id: 'mat_5',
    name: '意式拼配咖啡豆',
    category: 'coffee_bean',
    unit: 'kg',
    unitPrice: 95.00,
    defaultShelfLifeDays: 30,
    createdAt: new Date('2026-04-01'),
  },
];

const today = new Date();

export const mockInventoryBatches: InventoryBatch[] = [
  {
    id: 'batch_1',
    materialId: 'mat_1',
    material: mockMaterials[0],
    batchNumber: 'MILK-20260425-001',
    quantity: 20,
    remainingQuantity: 18.5,
    purchaseDate: new Date('2026-04-25'),
    expiryDate: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
    unitPrice: 15.00,
    status: 'critical',
    createdAt: new Date('2026-04-25'),
  },
  {
    id: 'batch_2',
    materialId: 'mat_1',
    material: mockMaterials[0],
    batchNumber: 'MILK-20260428-002',
    quantity: 25,
    remainingQuantity: 22,
    purchaseDate: new Date('2026-04-28'),
    expiryDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
    unitPrice: 15.00,
    status: 'warning',
    createdAt: new Date('2026-04-28'),
  },
  {
    id: 'batch_3',
    materialId: 'mat_3',
    material: mockMaterials[2],
    batchNumber: 'COFFEE-20260320-001',
    quantity: 10,
    remainingQuantity: 2.5,
    purchaseDate: new Date('2026-03-20'),
    expiryDate: new Date(today.getTime() + 0 * 24 * 60 * 60 * 1000),
    unitPrice: 85.00,
    status: 'critical',
    createdAt: new Date('2026-03-20'),
  },
  {
    id: 'batch_4',
    materialId: 'mat_3',
    material: mockMaterials[2],
    batchNumber: 'COFFEE-20260415-002',
    quantity: 15,
    remainingQuantity: 12,
    purchaseDate: new Date('2026-04-15'),
    expiryDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000),
    unitPrice: 85.00,
    status: 'warning',
    createdAt: new Date('2026-04-15'),
  },
  {
    id: 'batch_5',
    materialId: 'mat_2',
    material: mockMaterials[1],
    batchNumber: 'MILK-20260429-003',
    quantity: 15,
    remainingQuantity: 15,
    purchaseDate: new Date('2026-04-29'),
    expiryDate: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000),
    unitPrice: 16.50,
    status: 'warning',
    createdAt: new Date('2026-04-29'),
  },
  {
    id: 'batch_6',
    materialId: 'mat_5',
    material: mockMaterials[4],
    batchNumber: 'COFFEE-20260420-003',
    quantity: 8,
    remainingQuantity: 6.5,
    purchaseDate: new Date('2026-04-20'),
    expiryDate: new Date(today.getTime() + 18 * 24 * 60 * 60 * 1000),
    unitPrice: 95.00,
    status: 'fresh',
    createdAt: new Date('2026-04-20'),
  },
  {
    id: 'batch_7',
    materialId: 'mat_4',
    material: mockMaterials[3],
    batchNumber: 'COFFEE-20260425-004',
    quantity: 12,
    remainingQuantity: 10,
    purchaseDate: new Date('2026-04-25'),
    expiryDate: new Date(today.getTime() + 22 * 24 * 60 * 60 * 1000),
    unitPrice: 65.00,
    status: 'fresh',
    createdAt: new Date('2026-04-25'),
  },
];

export const mockWasteRecords: WasteRecord[] = [
  {
    id: 'waste_1',
    batchId: 'batch_1',
    batch: mockInventoryBatches[0],
    materialId: 'mat_1',
    material: mockMaterials[0],
    quantity: 1.5,
    unitPrice: 15.00,
    totalCost: 22.50,
    reason: 'overripe',
    reasonDescription: '临期未使用完毕，已变质',
    wasteDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'waste_2',
    batchId: 'batch_3',
    batch: mockInventoryBatches[2],
    materialId: 'mat_3',
    material: mockMaterials[2],
    quantity: 0.5,
    unitPrice: 85.00,
    totalCost: 42.50,
    reason: 'spoiled',
    reasonDescription: '储存不当导致受潮',
    wasteDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'waste_3',
    batchId: 'batch_1',
    batch: mockInventoryBatches[0],
    materialId: 'mat_1',
    material: mockMaterials[0],
    quantity: 0.5,
    unitPrice: 15.00,
    totalCost: 7.50,
    reason: 'mistake',
    reasonDescription: '制作失误',
    wasteDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'waste_4',
    batchId: 'batch_4',
    batch: mockInventoryBatches[3],
    materialId: 'mat_3',
    material: mockMaterials[2],
    quantity: 0.3,
    unitPrice: 85.00,
    totalCost: 25.50,
    reason: 'overripe',
    reasonDescription: '风味下降',
    wasteDate: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'waste_5',
    batchId: 'batch_1',
    batch: mockInventoryBatches[0],
    materialId: 'mat_1',
    material: mockMaterials[0],
    quantity: 1.0,
    unitPrice: 15.00,
    totalCost: 15.00,
    reason: 'overripe',
    reasonDescription: '过期无法使用',
    wasteDate: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'waste_6',
    batchId: 'batch_6',
    batch: mockInventoryBatches[5],
    materialId: 'mat_5',
    material: mockMaterials[4],
    quantity: 0.2,
    unitPrice: 95.00,
    totalCost: 19.00,
    reason: 'mistake',
    reasonDescription: '研磨失误',
    wasteDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'waste_7',
    batchId: 'batch_2',
    batch: mockInventoryBatches[1],
    materialId: 'mat_1',
    material: mockMaterials[0],
    quantity: 0.3,
    unitPrice: 15.00,
    totalCost: 4.50,
    reason: 'other',
    reasonDescription: '客户退回',
    wasteDate: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
    createdAt: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
  },
];

export const mockPurchaseSuggestions: PurchaseSuggestion[] = [
  {
    materialId: 'mat_1',
    materialName: '全脂鲜牛奶',
    currentStock: 40.5,
    avgDailyUsage: 8.5,
    daysUntilStockout: 4,
    suggestedQuantity: 50,
    urgency: 'high',
  },
  {
    materialId: 'mat_3',
    materialName: '阿拉比卡咖啡豆',
    currentStock: 14.5,
    avgDailyUsage: 1.2,
    daysUntilStockout: 12,
    suggestedQuantity: 20,
    urgency: 'medium',
  },
  {
    materialId: 'mat_2',
    materialName: '低脂鲜牛奶',
    currentStock: 15,
    avgDailyUsage: 3.5,
    daysUntilStockout: 4,
    suggestedQuantity: 25,
    urgency: 'high',
  },
  {
    materialId: 'mat_5',
    materialName: '意式拼配咖啡豆',
    currentStock: 6.5,
    avgDailyUsage: 0.8,
    daysUntilStockout: 8,
    suggestedQuantity: 15,
    urgency: 'medium',
  },
];

export const getDaysUntilExpiry = (expiryDate: Date): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getBatchStatus = (expiryDate: Date): 'fresh' | 'warning' | 'critical' | 'expired' => {
  const daysUntilExpiry = getDaysUntilExpiry(expiryDate);
  
  if (daysUntilExpiry <= 0) {
    return 'expired';
  } else if (daysUntilExpiry <= 2) {
    return 'critical';
  } else if (daysUntilExpiry <= 7) {
    return 'warning';
  } else {
    return 'fresh';
  }
};

export const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2)}`;
};

export const formatDate = (date: Date): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
