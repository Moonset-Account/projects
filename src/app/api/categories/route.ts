import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('获取品类失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取品类失败',
      },
      { status: 500 }
    );
  }
}
