import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const OrderStatus = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const assignedTo = searchParams.get('assignedTo');

    let where: any = {};

    if (userId) {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (assignedTo) {
      where.assignedTo = assignedTo;
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        address: true,
        timeSlot: true,
        orderItems: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error('获取订单失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取订单失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, addressId, timeSlotId, items, notes } = body;

    if (!userId || !addressId || !items || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少必要参数',
        },
        { status: 400 }
      );
    }

    const orderNumber = 'ORD' + Date.now().toString().slice(-8);

    const categories = await prisma.category.findMany({
      where: {
        id: { in: items.map((item: any) => item.categoryId) },
      },
    });

    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    let totalEstimatedPoints = 0;
    const orderItemsData = items.map((item: any) => {
      const category = categoryMap.get(item.categoryId);
      const points = category
        ? Number(category.pointsPerKg) * Number(item.weight)
        : 0;
      totalEstimatedPoints += points;
      return {
        categoryId: item.categoryId,
        weight: Number(item.weight),
        estimatedPoints: points,
        notes: item.notes || null,
      };
    });

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          addressId,
          timeSlotId: timeSlotId || null,
          status: OrderStatus.PENDING,
          notes: notes || null,
          scheduledDate: timeSlotId
            ? (
                await tx.timeSlot.findUnique({
                  where: { id: timeSlotId },
                })
              )?.date
            : null,
        },
      });

      await tx.orderItem.createMany({
        data: orderItemsData.map((item: any) => ({
          ...item,
          orderId: newOrder.id,
        })),
      });

      if (timeSlotId) {
        await tx.timeSlot.update({
          where: { id: timeSlotId },
          data: {
            currentOrders: { increment: 1 },
          },
        });
      }

      return {
        ...newOrder,
        totalEstimatedPoints,
        orderItems: orderItemsData,
      };
    });

    return NextResponse.json({
      success: true,
      data: order,
      message: '预约成功',
    });
  } catch (error) {
    console.error('创建订单失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '创建订单失败',
      },
      { status: 500 }
    );
  }
}
