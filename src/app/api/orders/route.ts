import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { OrderStatus } from '@/lib/types';

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            bouquetRecipe: true,
          },
        },
      },
      orderBy: {
        deliveryTime: 'asc',
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerAddress,
      customerNote,
      totalAmount,
      deliveryTime,
      status,
      isUrgent,
      items,
    } = body;

    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    const count = await prisma.order.count({
      where: {
        createdAt: {
          gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
          lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
        },
      },
    });

    const sequence = (count + 1).toString().padStart(4, '0');
    const orderNumber = `ORD${dateStr}${sequence}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName,
        customerPhone,
        customerAddress,
        customerNote,
        totalAmount,
        deliveryTime: new Date(deliveryTime),
        status: status || 'PENDING',
        isUrgent: isUrgent || false,
        items: {
          create: items.map((item: {
            bouquetRecipeId?: string;
            customName?: string;
            quantity: number;
            unitPrice?: number;
            note?: string;
          }) => ({
            bouquetRecipeId: item.bouquetRecipeId,
            customName: item.customName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            note: item.note,
          })),
        },
      },
      include: {
        items: {
          include: {
            bouquetRecipe: true,
          },
        },
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
