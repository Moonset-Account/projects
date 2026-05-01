import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const stations = await prisma.station.findMany({
			orderBy: { sortOrder: 'asc' },
			include: {
				dishes: {
					where: { isAvailable: true },
					orderBy: { sortOrder: 'asc' }
				}
			}
		});

		return json({ success: true, data: stations });
	} catch (e) {
		console.error('Failed to fetch stations:', e);
		return error(500, { message: '获取档口数据失败' });
	}
};
