import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { ShelfStatus } from '@/lib/constants';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(request: Request, { params }: Params) {
  try {
    const shelf = await prisma.shelf.findUnique({
      where: { id: params.id },
      include: {
        inventory: {
          include: {
            sku: true,
            abnormalTags: true,
          },
        },
      },
    });

    if (!shelf) {
      return NextResponse.json(
        { success: false, message: '货架不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: shelf,
    });
  } catch (error) {
    console.error('获取货架详情失败:', error);
    return NextResponse.json(
      { success: false, message: '获取货架详情失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { status, description, inventory } = body;

    const shelf = await prisma.shelf.findUnique({
      where: { id: params.id },
    });

    if (!shelf) {
      return NextResponse.json(
        { success: false, message: '货架不存在' },
        { status: 404 }
      );
    }

    const updatedShelf = await prisma.shelf.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(description !== undefined && { description }),
      },
      include: {
        inventory: {
          include: {
            sku: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedShelf,
    });
  } catch (error) {
    console.error('更新货架失败:', error);
    return NextResponse.json(
      { success: false, message: '更新货架失败' },
      { status: 500 }
    );
  }
}
