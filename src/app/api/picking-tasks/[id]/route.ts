import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { TaskStatus, OrderStatus, ItemStatus } from '@/lib/constants';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(request: Request, { params }: Params) {
  try {
    const task = await prisma.pickingTask.findUnique({
      where: { id: params.id },
      include: {
        order: true,
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
    });

    if (!task) {
      return NextResponse.json(
        { success: false, message: '拣货任务不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error('获取拣货任务失败:', error);
    return NextResponse.json(
      { success: false, message: '获取拣货任务失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { status, pickedQty } = body;

    const task = await prisma.pickingTask.findUnique({
      where: { id: params.id },
      include: {
        order: true,
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
    });

    if (!task) {
      return NextResponse.json(
        { success: false, message: '拣货任务不存在' },
        { status: 404 }
      );
    }

    const isComplete = status === TaskStatus.COMPLETED || pickedQty >= task.qty;
    const actualPickedQty = pickedQty ?? (isComplete ? task.qty : task.pickedQty);

    const updatedTask = await prisma.pickingTask.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(pickedQty !== undefined && { pickedQty: actualPickedQty }),
        pickedAt: isComplete ? new Date() : task.pickedAt,
      },
      include: {
        order: true,
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
    });

    // 如果任务完成，更新库存
    if (isComplete && task.inventory) {
      await prisma.inventory.update({
        where: { id: task.inventoryId },
        data: {
          quantity: Math.max(0, task.inventory.quantity - actualPickedQty),
        },
      });
    }

    // 检查订单是否所有任务都完成
    const orderTasks = await prisma.pickingTask.findMany({
      where: { orderId: task.orderId },
    });

    const allCompleted = orderTasks.every(t => t.status === TaskStatus.COMPLETED);
    const anyInProgress = orderTasks.some(t => t.status === TaskStatus.PICKING);

    if (allCompleted) {
      await prisma.order.update({
        where: { id: task.orderId },
        data: { status: OrderStatus.COMPLETED },
      });
    } else if (anyInProgress || isComplete) {
      await prisma.order.update({
        where: { id: task.orderId },
        data: { status: OrderStatus.PICKING },
      });
    }

    return NextResponse.json({
      success: true,
      data: updatedTask,
    });
  } catch (error) {
    console.error('更新拣货任务失败:', error);
    return NextResponse.json(
      { success: false, message: '更新拣货任务失败' },
      { status: 500 }
    );
  }
}
