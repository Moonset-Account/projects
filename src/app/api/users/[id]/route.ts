import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: params.id },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: '用户不存在',
        },
        { status: 404 }
      );
    }

    const pointsHistory = await prisma.pointsHistory.aggregate({
      where: { userId: params.id },
      _sum: {
        points: true,
      },
    });

    const totalPoints = pointsHistory._sum.points?.toNumber() || 0;

    return NextResponse.json({
      success: true,
      data: {
        ...user,
        totalPoints,
      },
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取用户信息失败',
      },
      { status: 500 }
    );
  }
}
