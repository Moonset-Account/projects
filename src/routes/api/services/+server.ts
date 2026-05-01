import { json, error } from '@sveltejs/kit';
import { prisma } from '$lib';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const services = await prisma.serviceItem.findMany({
			where: { isActive: true },
			orderBy: { price: 'asc' }
		});

		return json(services);
	} catch (e) {
		console.error('Error fetching services:', e);
		return error(500, '获取服务项目失败');
	}
};
