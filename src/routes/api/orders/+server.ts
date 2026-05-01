import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { PrismaClient } from '@prisma/client';

type TransactionClient = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

interface OrderItemWithDish {
	id: string;
	orderId: string;
	dishId: string;
	quantity: number;
	notes: string | null;
	dish: {
		id: string;
		name: string;
		price: { toNumber: () => number } | number;
	};
}

export const GET: RequestHandler = async () => {
	try {
		const orders = await prisma.order.findMany({
			orderBy: { createdAt: 'desc' },
			include: {
				table: true,
				items: {
					include: {
						dish: {
							include: {
								station: true,
								category: true
							}
						}
					}
				}
			}
		});

		return json({ success: true, data: orders });
	} catch (e) {
		console.error('Failed to fetch orders:', e);
		return error(500, { message: '获取订单数据失败' });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { tableId, guestCount, notes, items } = body;

		if (!tableId || !items || items.length === 0) {
			return error(400, { message: '桌台ID和菜品是必填项' });
		}

		const now = new Date();
		const orderNumber = `ORD${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;

		const order = await prisma.$transaction(async (tx: TransactionClient) => {
			const newOrder = await tx.order.create({
				data: {
					orderNumber,
					tableId,
					guestCount: parseInt(guestCount) || 0,
					notes
				}
			});

			await tx.orderItem.createMany({
				data: items.map((item: { dishId: string; quantity: number; notes?: string }) => ({
					orderId: newOrder.id,
					dishId: item.dishId,
					quantity: item.quantity,
					unitPrice: 0,
					notes: item.notes
				}))
			});

			const orderItems = (await tx.orderItem.findMany({
				where: { orderId: newOrder.id },
				include: { dish: true }
			})) as unknown as OrderItemWithDish[];

			const totalAmount = orderItems.reduce(
				(sum: number, item: OrderItemWithDish) => {
					const price = typeof item.dish.price === 'number' ? item.dish.price : (item.dish.price as { toNumber: () => number }).toNumber();
					return sum + item.quantity * price;
				},
				0
			);

			await tx.order.update({
				where: { id: newOrder.id },
				data: { totalAmount }
			});

			await tx.table.update({
				where: { id: tableId },
				data: {
					status: 'ORDERING',
					currentGuestCount: parseInt(guestCount) || 0
				}
			});

			return tx.order.findUnique({
				where: { id: newOrder.id },
				include: {
					table: true,
					items: {
						include: {
							dish: {
								include: {
									station: true,
									category: true
								}
							}
						}
					}
				}
			});
		});

		return json({ success: true, data: order });
	} catch (e) {
		console.error('Failed to create order:', e);
		return error(500, { message: '创建订单失败' });
	}
};
