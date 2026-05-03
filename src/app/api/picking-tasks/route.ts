import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { TaskStatus } from '@/lib/constants';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const status = searchParams.get('status') as string | null;

    const tasks = await prisma.pickingTask.findMany({
      where: {
        ...(orderId && { orderId }),
        ...(status && { status }),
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
      orderBy: [
        { order: { priority: 'desc' } },
        { pathOrder: 'asc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error('获取拣货任务失败:', error);
    return NextResponse.json(
      { success: false, message: '获取拣货任务失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, inventoryId, pathOrder, qty } = body;

    if (!orderId || !inventoryId) {
      return NextResponse.json(
        { success: false, message: '订单 ID 和库存 ID 为必填项' },
        { status: 400 }
      );
    }

    const task = await prisma.pickingTask.create({
      data: {
        orderId,
        inventoryId,
        pathOrder: pathOrder || 0,
        qty: qty || 1,
        pickedQty: 0,
        status: TaskStatus.PENDING,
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

    return NextResponse.json({
      success: true,
      data: task,
    }, { status: 201 });
  } catch (error) {
    console.error('创建拣货任务失败:', error);
    return NextResponse.json(
      { success: false, message: '创建拣货任务失败' },
      { status: 500 }
    );
  }
}
