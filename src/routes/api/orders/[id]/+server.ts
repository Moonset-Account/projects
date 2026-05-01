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

export const GET: RequestHandler = async ({ params }) => {
	try {
		const order = await prisma.order.findUnique({
			where: { id: params.id },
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

		if (!order) {
			return error(404, { message: '订单不存在' });
		}

		return json({ success: true, data: order });
	} catch (e) {
		console.error('Failed to fetch order:', e);
		return error(500, { message: '获取订单数据失败' });
	}
};

export const PATCH: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const { status, paymentStatus, notes, items } = body;

		const order = await prisma.$transaction(async (tx: TransactionClient) => {
			const updatedOrder = await tx.order.update({
				where: { id: params.id },
				data: {
					...(status && { status }),
					...(paymentStatus && { paymentStatus }),
					...(notes !== undefined && { notes })
				}
			});

			if (items && items.length > 0) {
				await tx.orderItem.createMany({
					data: items.map((item: { dishId: string; quantity: number; notes?: string }) => ({
						orderId: params.id,
						dishId: item.dishId,
						quantity: item.quantity,
						unitPrice: 0,
						notes: item.notes
					}))
				});

				const orderItems = (await tx.orderItem.findMany({
					where: { orderId: params.id },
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
					where: { id: params.id },
					data: { totalAmount }
				});
			}

			return tx.order.findUnique({
				where: { id: params.id },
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
		console.error('Failed to update order:', e);
		return error(500, { message: '更新订单失败' });
	}
};
