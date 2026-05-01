import { json, error } from '@sveltejs/kit';
import prisma from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');

		const today = new Date();
		today.setHours(0, 0, 0, 0);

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
		} else {
			const tomorrow = new Date(today);
			tomorrow.setDate(tomorrow.getDate() + 1);
			where.createdAt = {
				gte: today,
				lt: tomorrow
			};
		}

		const [totalOrders, todayOrders, exceptionOrders] = await Promise.all([
			prisma.order.findMany({
				where,
				include: { spec: true },
				orderBy: { createdAt: 'desc' }
			}),
			prisma.order.count({
				where: {
					createdAt: {
						gte: today,
						lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
					}
				}
			}),
			prisma.order.count({
				where: {
					...where,
					isException: true
				}
			})
		]);

		const totalWeight = totalOrders.reduce((sum, order) => sum + order.weight, 0);
		const totalPrice = totalOrders.reduce((sum, order) => sum + order.price, 0);

		const groupedBySpec: Record<string, { specName: string; count: number; weight: number; price: number }> = {};

		for (const order of totalOrders) {
			const specId = order.specId;
			if (!groupedBySpec[specId]) {
				groupedBySpec[specId] = {
					specName: order.spec.name,
					count: 0,
					weight: 0,
					price: 0
				};
			}
			groupedBySpec[specId].count += 1;
			groupedBySpec[specId].weight += order.weight;
			groupedBySpec[specId].price += order.price;
		}

		const specSummary = Object.values(groupedBySpec);

		return json({
			totalOrders: totalOrders.length,
			todayOrders,
			totalWeight,
			totalPrice,
			exceptionOrders,
			specSummary
		});
	} catch (e) {
		console.error('Error fetching stats:', e);
		throw error(500, '获取统计数据失败');
	}
};
