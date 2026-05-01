import { json, error } from '@sveltejs/kit';
import { prisma } from '$lib';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const stations = await prisma.station.findMany({
			include: {
				order: {
					include: {
						serviceItem: true,
						membershipCard: true
					}
				}
			},
			orderBy: { name: 'asc' }
		});

		return json(stations);
	} catch (e) {
		console.error('Error fetching stations:', e);
		return error(500, '获取工位信息失败');
	}
};
