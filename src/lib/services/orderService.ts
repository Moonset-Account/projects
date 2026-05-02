import prisma from '../prisma';
import { OrderStatus, OrderWithItems } from '../types';

export async function getAllOrders(): Promise<OrderWithItems[]> {
  return prisma.order.findMany({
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
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          bouquetRecipe: true,
        },
      },
    },
  });
}

export async function createOrder(data: {
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  customerNote?: string;
  totalAmount: number;
  deliveryTime: Date;
  status?: OrderStatus;
  isUrgent?: boolean;
  items: {
    bouquetRecipeId?: string;
    customName?: string;
    quantity: number;
    unitPrice?: number;
    note?: string;
  }[];
}): Promise<OrderWithItems> {
  const orderNumber = await generateOrderNumber();

  return prisma.order.create({
    data: {
      orderNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerAddress: data.customerAddress,
      customerNote: data.customerNote,
      totalAmount: data.totalAmount,
      deliveryTime: data.deliveryTime,
      status: data.status || 'PENDING',
      isUrgent: data.isUrgent || false,
      items: {
        create: data.items.map((item) => ({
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
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderWithItems> {
  return prisma.order.update({
    where: { id },
    data: { status },
    include: {
      items: {
        include: {
          bouquetRecipe: true,
        },
      },
    },
  });
}

export async function updateOrder(
  id: string,
  data: Partial<{
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    customerNote: string;
    totalAmount: number;
    deliveryTime: Date;
    status: OrderStatus;
    isUrgent: boolean;
    labelPrinted: boolean;
  }>
): Promise<OrderWithItems> {
  return prisma.order.update({
    where: { id },
    data,
    include: {
      items: {
        include: {
          bouquetRecipe: true,
        },
      },
    },
  });
}

export async function deleteOrder(id: string): Promise<void> {
  await prisma.order.delete({
    where: { id },
  });
}

async function generateOrderNumber(): Promise<string> {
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
  return `ORD${dateStr}${sequence}`;
}
