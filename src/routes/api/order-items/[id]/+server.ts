import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { OrderItem, OrderItemStatus } from '@prisma/client';

interface OrderItemWithDish extends OrderItem {
	dish: {
		id: string;
		name: string;
		price: { toNumber: () => number } | number;
	};
}

export const PATCH: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const { status, quantity, notes, callNumber, cancel } = body;

		if (cancel) {
			const updated = await prisma.orderItem.update({
				where: { id: params.id },
				data: {
					status: 'CANCELLED' as OrderItemStatus
				},
				include: {
					order: true,
					dish: {
						include: {
							station: true
						}
					}
				}
			});

			const orderItems = (await prisma.orderItem.findMany({
				where: { orderId: updated.orderId },
				include: { dish: true }
			})) as unknown as OrderItemWithDish[];

			const totalAmount = orderItems
				.filter((item: OrderItemWithDish) => item.status !== 'CANCELLED')
				.reduce((sum: number, item: OrderItemWithDish) => {
					const price = typeof item.dish.price === 'number' ? item.dish.price : (item.dish.price as { toNumber: () => number }).toNumber();
					return sum + item.quantity * price;
				}, 0);

			await prisma.order.update({
				where: { id: updated.orderId },
				data: { totalAmount }
			});

			return json({ success: true, data: updated });
		}

		const data: Record<string, unknown> = {};
		if (status) data.status = status;
		if (quantity !== undefined) data.quantity = parseInt(quantity);
		if (notes !== undefined) data.notes = notes;
		if (callNumber !== undefined) data.callNumber = callNumber;

		if (status === 'COOKING') {
			data.cookingStartedAt = new Date();
		} else if (status === 'COMPLETED') {
			data.completedAt = new Date();
		}

		const updatedItem = await prisma.orderItem.update({
			where: { id: params.id },
			data,
			include: {
				order: {
					include: {
						table: true
					}
				},
				dish: {
					include: {
						station: true
					}
				}
			}
		});

		const orderItems = await prisma.orderItem.findMany({
			where: { orderId: updatedItem.orderId }
		});

		const allPending = orderItems.every((item: OrderItem) => item.status === 'PENDING');
		const allCompleted = orderItems.every(
			(item: OrderItem) => item.status === 'COMPLETED' || item.status === 'DELIVERED' || item.status === 'CANCELLED'
		);
		const someCompleted = orderItems.some(
			(item: OrderItem) => item.status === 'COMPLETED' || item.status === 'DELIVERED'
		);
		const someCooking = orderItems.some((item: OrderItem) => item.status === 'COOKING');

		let orderStatus = updatedItem.order.status;
		if (allPending) {
			orderStatus = 'CONFIRMED';
		} else if (someCooking || (someCompleted && !allCompleted)) {
			orderStatus = 'COOKING';
		} else if (allCompleted) {
			orderStatus = 'COMPLETED';
		}

		if (orderStatus !== updatedItem.order.status) {
			await prisma.order.update({
				where: { id: updatedItem.orderId },
				data: {
					status: orderStatus,
					...(orderStatus === 'COMPLETED' && { completedAt: new Date() })
				}
			});
		}

		return json({ success: true, data: updatedItem });
	} catch (e) {
		console.error('Failed to update order item:', e);
		return error(500, { message: '更新订单项失败' });
	}
};
