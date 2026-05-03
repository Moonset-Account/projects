import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { updates, operation } = body;

    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { success: false, message: '批量更新数据为空' },
        { status: 400 }
      );
    }

    const results = [];
    let successCount = 0;
    let failedCount = 0;

    for (const update of updates) {
      try {
        const { id, shelfId, skuId, quantity, minThreshold, maxCapacity } = update;

        if (id) {
          const inventory = await prisma.inventory.findUnique({ where: { id } });
          if (inventory) {
            const updated = await prisma.inventory.update({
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
            results.push({ success: true, data: updated });
            successCount++;
          } else {
            results.push({ success: false, id, message: '库存记录不存在' });
            failedCount++;
          }
        } else if (shelfId) {
          const existing = await prisma.inventory.findUnique({ where: { shelfId } });
          if (existing) {
            const updated = await prisma.inventory.update({
              where: { shelfId },
              data: {
                ...(skuId !== undefined && { skuId: skuId || null }),
                ...(quantity !== undefined && { quantity }),
                ...(minThreshold !== undefined && { minThreshold }),
                ...(maxCapacity !== undefined && { maxCapacity }),
              },
              include: {
                shelf: true,
                sku: true,
              },
            });
            results.push({ success: true, data: updated });
            successCount++;
          } else {
            const created = await prisma.inventory.create({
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
            results.push({ success: true, data: created });
            successCount++;
          }
        } else {
          results.push({ success: false, message: '缺少必要的 ID 或 shelfId' });
          failedCount++;
        }
      } catch (error) {
        console.error('批量更新单项失败:', error);
        results.push({ success: false, message: '更新失败' });
        failedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        successCount,
        failedCount,
        total: updates.length,
        results,
      },
    });
  } catch (error) {
    console.error('批量更新库存失败:', error);
    return NextResponse.json(
      { success: false, message: '批量更新库存失败' },
      { status: 500 }
    );
  }
}
