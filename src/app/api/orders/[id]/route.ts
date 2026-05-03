import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const OrderStatus = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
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

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: '订单不存在',
        },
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
      {
        success: false,
        error: '获取订单详情失败',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const {
      status,
      assignedTo,
      totalWeight,
      totalPoints,
      exceptionNotes,
      notes,
    } = body;

    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        orderItems: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        {
          success: false,
          error: '订单不存在',
        },
        { status: 404 }
      );
    }

    const updateData: any = {};

    if (status) {
      updateData.status = status;
      if (status === OrderStatus.COMPLETED) {
        updateData.completedAt = new Date();
      }
    }

    if (assignedTo !== undefined) {
      updateData.assignedTo = assignedTo || null;
    }

    if (totalWeight !== undefined) {
      updateData.totalWeight = totalWeight;
    }

    if (totalPoints !== undefined) {
      updateData.totalPoints = totalPoints;
    }

    if (exceptionNotes !== undefined) {
      updateData.exceptionNotes = exceptionNotes;
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const order = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: params.id },
        data: updateData,
        include: {
          orderItems: {
            include: {
              category: true,
            },
          },
        },
      });

      if (
        status === OrderStatus.COMPLETED &&
        totalPoints &&
        !existingOrder.completedAt
      ) {
        await tx.pointsHistory.create({
          data: {
            userId: existingOrder.userId,
            points: totalPoints,
            type: 'EARN',
            description: `回收物品获得积分 - 订单 ${updatedOrder.orderNumber}`,
            orderId: updatedOrder.id,
          },
        });
      }

      return updatedOrder;
    });

    return NextResponse.json({
      success: true,
      data: order,
      message: '订单更新成功',
    });
  } catch (error) {
    console.error('更新订单失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '更新订单失败',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
    });

    if (!existingOrder) {
      return NextResponse.json(
        {
          success: false,
          error: '订单不存在',
        },
        { status: 404 }
      );
    }

    if (
      existingOrder.status !== OrderStatus.PENDING &&
      existingOrder.status !== OrderStatus.CANCELLED
    ) {
      return NextResponse.json(
        {
          success: false,
          error: '只能取消待处理的订单',
        },
        { status: 400 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      if (existingOrder.timeSlotId) {
        await tx.timeSlot.update({
          where: { id: existingOrder.timeSlotId },
          data: {
            currentOrders: { decrement: 1 },
          },
        });
      }

      return tx.order.update({
        where: { id: params.id },
        data: {
          status: OrderStatus.CANCELLED,
        },
      });
    });

    return NextResponse.json({
      success: true,
      data: order,
      message: '订单已取消',
    });
  } catch (error) {
    console.error('取消订单失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '取消订单失败',
      },
      { status: 500 }
    );
  }
}
