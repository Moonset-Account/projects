export interface Zone {
  id: string;
  name: string;
  code: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Slot {
  id: string;
  code: string;
  name: string;
  row: number;
  col: number;
  capacity: number;
  zoneId: string;
  zone?: Zone;
  inventories?: Inventory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  description?: string;
  unit: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Inventory {
  id: string;
  slotId: string;
  productId: string;
  quantity: number;
  slot?: Slot;
  product?: Product;
  createdAt: Date;
  updatedAt: Date;
}

export type TransactionType = 'IN' | 'OUT';
export type TransactionStatus = 'NORMAL' | 'ABNORMAL';

export interface Transaction {
  id: string;
  type: TransactionType;
  barcode: string;
  productName: string;
  slotCode: string;
  quantity: number;
  operator: string;
  status: TransactionStatus;
  remark?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SlotWithInventory extends Slot {
  inventories: Inventory[];
  totalQuantity: number;
  occupancyRate: number;
}
