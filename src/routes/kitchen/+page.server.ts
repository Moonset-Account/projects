import prisma from '$lib/server/prisma';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	try {
		const stations = await prisma.station.findMany({
			orderBy: { sortOrder: 'asc' }
		});

		const activeOrders = await prisma.order.findMany({
			where: {
				status: {
					in: ['CONFIRMED', 'COOKING', 'PARTIALLY_COMPLETED']
				}
			},
			include: {
				table: true,
				items: {
					include: {
						dish: {
							include: {
								station: true
							}
						}
					},
					orderBy: {
						createdAt: 'asc'
					}
				}
			},
			orderBy: {
				createdAt: 'asc'
			}
		});

		return {
			stations,
			activeOrders
		};
	} catch (e) {
		console.error('Failed to load kitchen data:', e);
		return {
			stations: [],
			activeOrders: [],
			error: '加载后厨数据失败'
		};
	}
};
