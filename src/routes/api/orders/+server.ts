import { json, error } from '@sveltejs/kit';
import prisma from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');
		const isException = url.searchParams.get('isException');

		const where: Record<string, unknown> = {};

		if (startDate || endDate) {
			where.createdAt = {};
			if (startDate) {
				where.createdAt.gte = new Date(startDate);
			}
			if (endDate) {
				const end = new Date(endDate);
				end.setHours(23, 59, 59, 999);
				where.createdAt.lte = end;
			}
		}

		if (isException === 'true') {
			where.isException = true;
		}

		const orders = await prisma.order.findMany({
			where,
			include: { spec: true },
			orderBy: { createdAt: 'desc' }
		});

		return json(orders);
	} catch (e) {
		console.error('Error fetching orders:', e);
		throw error(500, '获取订单列表失败');
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { specId, weight, price, boxNumber, notes, isException } = body;

		const latestBox = await prisma.order.findFirst({
			where: { specId },
			orderBy: { createdAt: 'desc' },
			select: { boxNumber: true }
		});

		const nextBoxNumber = latestBox ? latestBox.boxNumber + 1 : 1;

		const order = await prisma.order.create({
			data: {
				specId,
				weight: parseFloat(weight),
				price: parseFloat(price),
				boxNumber: boxNumber || nextBoxNumber,
				status: 'completed',
				notes: notes || null,
				isException: isException || false
			},
			include: { spec: true }
		});

		return json(order, { status: 201 });
	} catch (e) {
		console.error('Error creating order:', e);
		throw error(500, '创建订单失败');
	}
};
