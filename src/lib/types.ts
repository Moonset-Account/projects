export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';

export type TransactionType = 'PURCHASE' | 'USAGE' | 'WASTAGE' | 'ADJUSTMENT';

export interface FlowerMaterialWithSupplier {
  id: string;
  name: string;
  category: string | null;
  unit: string;
  minStockLevel: number;
  currentStock: number;
  unitPrice: number | null;
  supplierId: string | null;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  supplier: {
    id: string;
    name: string;
    contact: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    note: string | null;
    createdAt: Date;
    updatedAt: Date;
  } | null;
}

export interface BouquetRecipeWithItems {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: {
    id: string;
    bouquetRecipeId: string;
    flowerMaterialId: string;
    quantity: number;
    note: string | null;
    flowerMaterial: {
      id: string;
      name: string;
      category: string | null;
      unit: string;
      minStockLevel: number;
      currentStock: number;
      unitPrice: number | null;
      supplierId: string | null;
      note: string | null;
      createdAt: Date;
      updatedAt: Date;
    };
  }[];
}

export interface OrderWithItems {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string | null;
  customerAddress: string | null;
  customerNote: string | null;
  totalAmount: number;
  deliveryTime: Date;
  status: string;
  isUrgent: boolean;
  labelPrinted: boolean;
  createdAt: Date;
  updatedAt: Date;
  items: {
    id: string;
    orderId: string;
    bouquetRecipeId: string | null;
    customName: string | null;
    quantity: number;
    unitPrice: number | null;
    note: string | null;
    bouquetRecipe: {
      id: string;
      name: string;
      description: string | null;
      price: number | null;
      imageUrl: string | null;
      createdAt: Date;
      updatedAt: Date;
    } | null;
  }[];
}
