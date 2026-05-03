import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { ShelfStatus } from '@/lib/constants';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const zone = searchParams.get('zone');
    const status = searchParams.get('status') as string | null;
    const withInventory = searchParams.get('withInventory') === 'true';

    const shelves = await prisma.shelf.findMany({
      where: {
        ...(zone && { zone }),
        ...(status && { status }),
      },
      include: withInventory
        ? {
            inventory: {
              include: {
                sku: true,
              },
            },
          }
        : undefined,
      orderBy: [
        { zone: 'asc' },
        { row: 'asc' },
        { col: 'asc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: shelves,
    });
  } catch (error) {
    console.error('获取货架失败:', error);
    return NextResponse.json(
      { success: false, message: '获取货架数据失败' },
      { status: 500 }
    );
  }
}
