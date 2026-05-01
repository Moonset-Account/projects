import { json, error } from '@sveltejs/kit';
import prisma from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const specs = await prisma.productSpec.findMany({
			where: { isActive: true },
			orderBy: { sortOrder: 'asc' }
		});
		return json(specs);
	} catch (e) {
		console.error('Error fetching specs:', e);
		throw error(500, '获取产品规格失败');
	}
};
