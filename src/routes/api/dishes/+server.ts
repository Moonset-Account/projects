import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const dishes = await prisma.dish.findMany({
			orderBy: [
				{ category: { sortOrder: 'asc' } },
				{ sortOrder: 'asc' }
			],
			include: {
				category: true,
				station: true
			}
		});

		return json({ success: true, data: dishes });
	} catch (e) {
		console.error('Failed to fetch dishes:', e);
		return error(500, { message: '获取菜品数据失败' });
	}
};
