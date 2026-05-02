import prisma from '../prisma';
import { FlowerMaterialWithSupplier, TransactionType } from '../types';

export async function getAllFlowerMaterials(): Promise<FlowerMaterialWithSupplier[]> {
  return prisma.flowerMaterial.findMany({
    include: {
      supplier: true,
    },
    orderBy: {
      name: 'asc',
    },
  });
}

export async function getLowStockMaterials(): Promise<FlowerMaterialWithSupplier[]> {
  const materials = await prisma.flowerMaterial.findMany({
    include: {
      supplier: true,
    },
    orderBy: {
      currentStock: 'asc',
    },
  });

  return materials.filter((m) => m.currentStock <= m.minStockLevel);
}

export async function getFlowerMaterialById(id: string): Promise<FlowerMaterialWithSupplier | null> {
  return prisma.flowerMaterial.findUnique({
    where: { id },
    include: {
      supplier: true,
    },
  });
}

export async function createFlowerMaterial(data: {
  name: string;
  category?: string;
  unit: string;
  minStockLevel?: number;
  currentStock?: number;
  unitPrice?: number;
  supplierId?: string;
  note?: string;
}): Promise<FlowerMaterialWithSupplier> {
  return prisma.flowerMaterial.create({
    data: {
      name: data.name,
      category: data.category,
      unit: data.unit,
      minStockLevel: data.minStockLevel || 0,
      currentStock: data.currentStock || 0,
      unitPrice: data.unitPrice,
      supplierId: data.supplierId,
      note: data.note,
    },
    include: {
      supplier: true,
    },
  });
}

export async function updateFlowerMaterial(
  id: string,
  data: Partial<{
    name: string;
    category: string;
    unit: string;
    minStockLevel: number;
    currentStock: number;
    unitPrice: number;
    supplierId: string;
    note: string;
  }>
): Promise<FlowerMaterialWithSupplier> {
  return prisma.flowerMaterial.update({
    where: { id },
    data,
    include: {
      supplier: true,
    },
  });
}

export async function addStock(
  materialId: string,
  quantity: number,
  purchaseRecordId?: string,
  note?: string
): Promise<FlowerMaterialWithSupplier> {
  const material = await prisma.flowerMaterial.findUnique({
    where: { id: materialId },
  });

  if (!material) {
    throw new Error('Flower material not found');
  }

  const newBalance = material.currentStock + quantity;

  await prisma.inventoryTransaction.create({
    data: {
      flowerMaterialId: materialId,
      type: 'PURCHASE' as TransactionType,
      quantity,
      balance: newBalance,
      referenceType: purchaseRecordId ? 'PURCHASE' : null,
      referenceId: purchaseRecordId,
      note,
    },
  });

  return prisma.flowerMaterial.update({
    where: { id: materialId },
    data: { currentStock: newBalance },
    include: {
      supplier: true,
    },
  });
}

export async function consumeStock(
  materialId: string,
  quantity: number,
  orderId?: string,
  note?: string
): Promise<FlowerMaterialWithSupplier> {
  const material = await prisma.flowerMaterial.findUnique({
    where: { id: materialId },
  });

  if (!material) {
    throw new Error('Flower material not found');
  }

  if (material.currentStock < quantity) {
    throw new Error('Insufficient stock');
  }

  const newBalance = material.currentStock - quantity;

  await prisma.inventoryTransaction.create({
    data: {
      flowerMaterialId: materialId,
      type: 'USAGE' as TransactionType,
      quantity: -quantity,
      balance: newBalance,
      referenceType: orderId ? 'ORDER' : null,
      referenceId: orderId,
      note,
    },
  });

  return prisma.flowerMaterial.update({
    where: { id: materialId },
    data: { currentStock: newBalance },
    include: {
      supplier: true,
    },
  });
}

export async function recordWastage(
  materialId: string,
  quantity: number,
  reason: string,
  note?: string
): Promise<void> {
  const material = await prisma.flowerMaterial.findUnique({
    where: { id: materialId },
  });

  if (!material) {
    throw new Error('Flower material not found');
  }

  if (material.currentStock < quantity) {
    throw new Error('Insufficient stock');
  }

  const newBalance = material.currentStock - quantity;

  await prisma.$transaction([
    prisma.wastageRecord.create({
      data: {
        flowerMaterialId: materialId,
        quantity,
        reason,
        note,
      },
    }),
    prisma.inventoryTransaction.create({
      data: {
        flowerMaterialId: materialId,
        type: 'WASTAGE' as TransactionType,
        quantity: -quantity,
        balance: newBalance,
        note: `损耗: ${reason}`,
      },
    }),
    prisma.flowerMaterial.update({
      where: { id: materialId },
      data: { currentStock: newBalance },
    }),
  ]);
}

export async function getInventoryTransactions(materialId?: string) {
  const where = materialId ? { flowerMaterialId: materialId } : {};

  return prisma.inventoryTransaction.findMany({
    where,
    include: {
      flowerMaterial: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}
