import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const records = await prisma.wastageRecord.findMany({
      include: {
        flowerMaterial: true,
      },
      orderBy: {
        wastageDate: 'desc',
      },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error('Error fetching wastages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wastages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { flowerMaterialId, quantity, reason, note } = body;

    const material = await prisma.flowerMaterial.findUnique({
      where: { id: flowerMaterialId },
    });

    if (!material) {
      return NextResponse.json(
        { error: 'Flower material not found' },
        { status: 404 }
      );
    }

    if (material.currentStock < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      );
    }

    const newBalance = material.currentStock - quantity;

    const result = await prisma.$transaction(async (tx) => {
      const wastageRecord = await tx.wastageRecord.create({
        data: {
          flowerMaterialId,
          quantity,
          reason,
          note,
        },
        include: {
          flowerMaterial: true,
        },
      });

      await tx.inventoryTransaction.create({
        data: {
          flowerMaterialId,
          type: 'WASTAGE',
          quantity: -quantity,
          balance: newBalance,
          note: `损耗: ${reason}`,
        },
      });

      await tx.flowerMaterial.update({
        where: { id: flowerMaterialId },
        data: { currentStock: newBalance },
      });

      return wastageRecord;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating wastage:', error);
    return NextResponse.json(
      { error: 'Failed to create wastage' },
      { status: 500 }
    );
  }
}
