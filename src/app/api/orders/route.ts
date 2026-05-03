import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { OrderStatus, Priority } from '@/lib/constants';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as string | null;
    const priority = searchParams.get('priority') as string | null;
    const orderNo = searchParams.get('orderNo');

    const orders = await prisma.order.findMany({
      where: {
        ...(status && { status }),
        ...(priority && { priority }),
        ...(orderNo && { orderNo: { contains: orderNo } }),
      },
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
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error('获取订单失败:', error);
    return NextResponse.json(
      { success: false, message: '获取订单数据失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderNo, customerName, priority, items } = body;

    if (!orderNo || !customerName || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: '订单号、客户名称和订单项为必填项' },
        { status: 400 }
      );
    }

    const existingOrder = await prisma.order.findUnique({
      where: { orderNo },
    });

    if (existingOrder) {
      return NextResponse.json(
        { success: false, message: '订单号已存在' },
        { status: 400 }
      );
    }

    const order = await prisma.order.create({
      data: {
        orderNo,
        customerName,
        priority: priority || Priority.NORMAL,
        orderItems: {
          create: items.map((item: any) => ({
            skuId: item.skuId,
            requestedQty: item.requestedQty,
          })),
        },
      },
      include: {
        orderItems: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: order,
    }, { status: 201 });
  } catch (error) {
    console.error('创建订单失败:', error);
    return NextResponse.json(
      { success: false, message: '创建订单失败' },
      { status: 500 }
    );
  }
}
