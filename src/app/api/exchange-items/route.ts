import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('activeOnly');

    const where: any = {};
    if (activeOnly === 'true') {
      where.isActive = true;
      where.stock = { gt: 0 };
    }

    const items = await prisma.exchangeItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error('获取兑换商品失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取兑换商品失败',
      },
      { status: 500 }
    );
  }
}
