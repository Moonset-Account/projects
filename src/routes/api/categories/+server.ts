import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const categories = await prisma.category.findMany({
			orderBy: { sortOrder: 'asc' },
			include: {
				dishes: {
					where: { isAvailable: true },
					orderBy: { sortOrder: 'asc' }
				}
			}
		});

		return json({ success: true, data: categories });
	} catch (e) {
		console.error('Failed to fetch categories:', e);
		return error(500, { message: '获取分类数据失败' });
	}
};
