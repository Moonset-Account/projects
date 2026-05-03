import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { CheckStatus } from '@/lib/constants';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as string | null;
    const inventoryId = searchParams.get('inventoryId');

    const checks = await prisma.inventoryCheck.findMany({
      where: {
        ...(status && { status }),
        ...(inventoryId && { inventoryId }),
      },
      include: {
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
      orderBy: [
        { checkedAt: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: checks,
    });
  } catch (error) {
    console.error('获取盘点记录失败:', error);
    return NextResponse.json(
      { success: false, message: '获取盘点记录失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { inventoryId, expectedQty, actualQty, checkedBy } = body;

    if (!inventoryId) {
      return NextResponse.json(
        { success: false, message: '库存 ID 为必填项' },
        { status: 400 }
      );
    }

    const difference = actualQty !== undefined && expectedQty !== undefined
      ? actualQty - expectedQty
      : 0;

    const check = await prisma.inventoryCheck.create({
      data: {
        inventoryId,
        expectedQty: expectedQty ?? 0,
        actualQty: actualQty ?? 0,
        difference,
        checkedBy: checkedBy || '系统',
        status: difference !== 0 ? CheckStatus.DISCREPANCY : CheckStatus.COMPLETED,
        checkedAt: new Date(),
      },
      include: {
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
    });

    // 如果有差异，创建异常标记
    if (difference !== 0) {
      await prisma.abnormalTag.create({
        data: {
          inventoryId,
          type: difference < 0 ? 'SHORTAGE' : 'OTHER',
          description: `盘点差异: 期望 ${expectedQty}, 实际 ${actualQty}, 差异 ${difference}`,
          reportedBy: checkedBy || '盘点系统',
          status: 'OPEN',
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: check,
    }, { status: 201 });
  } catch (error) {
    console.error('创建盘点记录失败:', error);
    return NextResponse.json(
      { success: false, message: '创建盘点记录失败' },
      { status: 500 }
    );
  }
}
