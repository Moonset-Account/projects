import prisma from '../prisma';

export async function getAllPurchaseRecords() {
  return prisma.purchaseRecord.findMany({
    include: {
      flowerMaterial: true,
      supplier: true,
    },
    orderBy: {
      purchaseDate: 'desc',
    },
  });
}

export async function getPurchaseRecordById(id: string) {
  return prisma.purchaseRecord.findUnique({
    where: { id },
    include: {
      flowerMaterial: true,
      supplier: true,
    },
  });
}

export async function createPurchaseRecord(data: {
  flowerMaterialId: string;
  supplierId?: string;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
  purchaseDate?: Date;
  batchNumber?: string;
  expirationDate?: Date;
  note?: string;
}) {
  const purchaseDate = data.purchaseDate || new Date();

  const purchaseRecord = await prisma.purchaseRecord.create({
    data: {
      flowerMaterialId: data.flowerMaterialId,
      supplierId: data.supplierId,
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      totalPrice: data.totalPrice,
      purchaseDate,
      batchNumber: data.batchNumber,
      expirationDate: data.expirationDate,
      note: data.note,
    },
    include: {
      flowerMaterial: true,
      supplier: true,
    },
  });

  const material = await prisma.flowerMaterial.findUnique({
    where: { id: data.flowerMaterialId },
  });

  if (material) {
    const newBalance = material.currentStock + data.quantity;

    await prisma.inventoryTransaction.create({
      data: {
        flowerMaterialId: data.flowerMaterialId,
        type: 'PURCHASE',
        quantity: data.quantity,
        balance: newBalance,
        referenceType: 'PURCHASE',
        referenceId: purchaseRecord.id,
        note: data.note,
      },
    });

    await prisma.flowerMaterial.update({
      where: { id: data.flowerMaterialId },
      data: { currentStock: newBalance },
    });
  }

  return purchaseRecord;
}

export async function updatePurchaseRecord(
  id: string,
  data: Partial<{
    flowerMaterialId: string;
    supplierId: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    purchaseDate: Date;
    batchNumber: string;
    expirationDate: Date;
    note: string;
  }>
) {
  return prisma.purchaseRecord.update({
    where: { id },
    data,
    include: {
      flowerMaterial: true,
      supplier: true,
    },
  });
}

export async function deletePurchaseRecord(id: string) {
  return prisma.purchaseRecord.delete({
    where: { id },
  });
}

export async function getPurchaseTimeline(limit: number = 20) {
  return prisma.purchaseRecord.findMany({
    take: limit,
    include: {
      flowerMaterial: true,
      supplier: true,
    },
    orderBy: {
      purchaseDate: 'desc',
    },
  });
}
