import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type');
    const limit = searchParams.get('limit');

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少用户ID',
        },
        { status: 400 }
      );
    }

    const where: any = { userId };
    if (type) {
      where.type = type;
    }

    const pointsHistory = await prisma.pointsHistory.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit ? parseInt(limit) : undefined,
      include: {
        order: {
          select: {
            orderNumber: true,
          },
        },
      },
    });

    const aggregate = await prisma.pointsHistory.aggregate({
      where: { userId },
      _sum: {
        points: true,
      },
    });

    const totalPoints = aggregate._sum.points?.toNumber() || 0;

    return NextResponse.json({
      success: true,
      data: {
        totalPoints,
        history: pointsHistory,
      },
    });
  } catch (error) {
    console.error('获取积分记录失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取积分记录失败',
      },
      { status: 500 }
    );
  }
}
