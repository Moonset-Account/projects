import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const records = await prisma.purchaseRecord.findMany({
      include: {
        flowerMaterial: true,
        supplier: true,
      },
      orderBy: {
        purchaseDate: 'desc',
      },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error('Error fetching purchases:', error);
    return NextResponse.json(
      { error: 'Failed to fetch purchases' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      flowerMaterialId,
      supplierId,
      quantity,
      unitPrice,
      totalPrice,
      purchaseDate,
      batchNumber,
      expirationDate,
      note,
    } = body;

    const material = await prisma.flowerMaterial.findUnique({
      where: { id: flowerMaterialId },
    });

    if (!material) {
      return NextResponse.json(
        { error: 'Flower material not found' },
        { status: 404 }
      );
    }

    const newBalance = material.currentStock + quantity;

    const result = await prisma.$transaction(async (tx) => {
      const purchaseRecord = await tx.purchaseRecord.create({
        data: {
          flowerMaterialId,
          supplierId: supplierId || null,
          quantity,
          unitPrice,
          totalPrice,
          purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
          batchNumber,
          expirationDate: expirationDate ? new Date(expirationDate) : null,
          note,
        },
        include: {
          flowerMaterial: true,
          supplier: true,
        },
      });

      await tx.inventoryTransaction.create({
        data: {
          flowerMaterialId,
          type: 'PURCHASE',
          quantity,
          balance: newBalance,
          referenceType: 'PURCHASE',
          referenceId: purchaseRecord.id,
          note,
        },
      });

      await tx.flowerMaterial.update({
        where: { id: flowerMaterialId },
        data: { currentStock: newBalance },
      });

      return purchaseRecord;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating purchase:', error);
    return NextResponse.json(
      { error: 'Failed to create purchase' },
      { status: 500 }
    );
  }
}
