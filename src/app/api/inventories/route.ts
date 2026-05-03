import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const shelfId = searchParams.get('shelfId');
    const skuId = searchParams.get('skuId');
    const lowStock = searchParams.get('lowStock') === 'true';
    const empty = searchParams.get('empty') === 'true';

    const inventories = await prisma.inventory.findMany({
      where: {
        ...(shelfId && { shelfId }),
        ...(skuId && { skuId }),
        ...(lowStock && {
          quantity: { lte: prisma.inventory.fields.minThreshold },
        }),
        ...(empty && {
          skuId: null,
        }),
      },
      include: {
        shelf: true,
        sku: true,
        abnormalTags: {
          where: {
            status: { not: 'CLOSED' },
          },
        },
      },
      orderBy: [
        { shelf: { zone: 'asc' } },
        { shelf: { row: 'asc' } },
        { shelf: { col: 'asc' } },
      ],
    });

    return NextResponse.json({
      success: true,
      data: inventories,
    });
  } catch (error) {
    console.error('获取库存失败:', error);
    return NextResponse.json(
      { success: false, message: '获取库存数据失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, skuId, quantity, minThreshold, maxCapacity } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: '库存记录 ID 为必填项' },
        { status: 400 }
      );
    }

    const inventory = await prisma.inventory.findUnique({
      where: { id },
    });

    if (!inventory) {
      return NextResponse.json(
        { success: false, message: '库存记录不存在' },
        { status: 404 }
      );
    }

    const updatedInventory = await prisma.inventory.update({
      where: { id },
      data: {
        ...(skuId !== undefined && { skuId: skuId || null }),
        ...(quantity !== undefined && { quantity }),
        ...(minThreshold !== undefined && { minThreshold }),
        ...(maxCapacity !== undefined && { maxCapacity }),
        lastRestockedAt: quantity !== undefined && quantity > inventory.quantity ? new Date() : inventory.lastRestockedAt,
      },
      include: {
        shelf: true,
        sku: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedInventory,
    });
  } catch (error) {
    console.error('更新库存失败:', error);
    return NextResponse.json(
      { success: false, message: '更新库存失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { shelfId, skuId, quantity, minThreshold, maxCapacity } = body;

    if (!shelfId) {
      return NextResponse.json(
        { success: false, message: '货架 ID 为必填项' },
        { status: 400 }
      );
    }

    const existingInventory = await prisma.inventory.findUnique({
      where: { shelfId },
    });

    if (existingInventory) {
      return NextResponse.json(
        { success: false, message: '该货架已有库存记录，请使用更新接口' },
        { status: 400 }
      );
    }

    const inventory = await prisma.inventory.create({
      data: {
        shelfId,
        skuId: skuId || null,
        quantity: quantity || 0,
        minThreshold: minThreshold || 10,
        maxCapacity: maxCapacity || 100,
      },
      include: {
        shelf: true,
        sku: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: inventory,
    }, { status: 201 });
  } catch (error) {
    console.error('创建库存记录失败:', error);
    return NextResponse.json(
      { success: false, message: '创建库存记录失败' },
      { status: 500 }
    );
  }
}
