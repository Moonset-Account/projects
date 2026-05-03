import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { OrderStatus, TaskStatus } from '@/lib/constants';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(request: Request, { params }: Params) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        orderItems: {
          include: {
            sku: true,
          },
        },
        pickingTasks: {
          include: {
            inventory: {
              include: {
                shelf: true,
                sku: true,
              },
            },
          },
          orderBy: {
            pathOrder: 'asc',
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: '订单不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('获取订单详情失败:', error);
    return NextResponse.json(
      { success: false, message: '获取订单详情失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { status } = body;

    const order = await prisma.order.findUnique({
      where: { id: params.id },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: '订单不存在' },
        { status: 404 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
      },
      include: {
        orderItems: {
          include: {
            sku: true,
          },
        },
        pickingTasks: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedOrder,
    });
  } catch (error) {
    console.error('更新订单失败:', error);
    return NextResponse.json(
      { success: false, message: '更新订单失败' },
      { status: 500 }
    );
  }
}
