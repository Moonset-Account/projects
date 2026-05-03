import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const collectors = await prisma.user.findMany({
      where: {
        role: 'COLLECTOR',
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: collectors,
    });
  } catch (error) {
    console.error('获取回收员列表失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取回收员列表失败',
      },
      { status: 500 }
    );
  }
}
