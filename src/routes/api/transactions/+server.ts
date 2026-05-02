import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const type = url.searchParams.get('type');
    const status = url.searchParams.get('status');
    const operator = url.searchParams.get('operator');
    const barcode = url.searchParams.get('barcode');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (operator) where.operator = { contains: operator };
    if (barcode) where.barcode = { contains: barcode };

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
    return json(transactions);
  } catch (error) {
    return json({ error: '获取交易记录失败' }, { status: 500 });
  }
};

export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = await request.json();
    const { type, barcode, slotCode, quantity, operator, status, remark } = data;

    const product = await prisma.product.findUnique({
      where: { barcode }
    });

    if (!product) {
      return json({ error: '产品不存在' }, { status: 400 });
    }

    const slot = await prisma.slot.findUnique({
      where: { code: slotCode },
      include: { inventories: true }
    });

    if (!slot) {
      return json({ error: '货位不存在' }, { status: 400 });
    }

    let currentInventory = slot.inventories.find(inv => inv.productId === product.id);
    let newQuantity = currentInventory ? currentInventory.quantity : 0;

    if (type === 'IN') {
      newQuantity += quantity;
      if (newQuantity > slot.capacity) {
        return json({ error: `货位容量不足，最大容量: ${slot.capacity}` }, { status: 400 });
      }
    } else {
      newQuantity -= quantity;
      if (newQuantity < 0) {
        return json({ error: '库存不足' }, { status: 400 });
      }
    }

    const transaction = await prisma.$transaction(async (tx) => {
      if (currentInventory) {
        await tx.inventory.update({
          where: { id: currentInventory.id },
          data: { quantity: newQuantity }
        });
      } else if (type === 'IN') {
        await tx.inventory.create({
          data: {
            slotId: slot.id,
            productId: product.id,
            quantity: newQuantity
          }
        });
      } else if (currentInventory && newQuantity === 0) {
        await tx.inventory.delete({
          where: { id: currentInventory.id }
        });
      }

      const newTransaction = await tx.transaction.create({
        data: {
          type,
          barcode,
          productName: product.name,
          slotCode,
          quantity,
          operator,
          status: status || 'NORMAL',
          remark
        }
      });

      return newTransaction;
    });

    return json(transaction);
  } catch (error) {
    console.error(error);
    return json({ error: '操作失败' }, { status: 500 });
  }
};
