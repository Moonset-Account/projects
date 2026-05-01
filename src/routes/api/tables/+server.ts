import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const tables = await prisma.table.findMany({
			orderBy: [
				{ area: 'asc' },
				{ tableNumber: 'asc' }
			],
			include: {
				orders: {
					where: {
						status: {
							notIn: ['PAID', 'CANCELLED']
						}
					},
					include: {
						items: {
							include: {
								dish: true
							}
						}
					},
					orderBy: {
						createdAt: 'desc'
					}
				}
			}
		});

		return json({ success: true, data: tables });
	} catch (e) {
		console.error('Failed to fetch tables:', e);
		return error(500, { message: '获取桌台数据失败' });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { tableNumber, capacity, area } = body;

		if (!tableNumber || !capacity) {
			return error(400, { message: '桌台号和容量是必填项' });
		}

		const table = await prisma.table.create({
			data: {
				tableNumber,
				capacity: parseInt(capacity),
				area
			}
		});

		return json({ success: true, data: table });
	} catch (e) {
		console.error('Failed to create table:', e);
		return error(500, { message: '创建桌台失败' });
	}
};
