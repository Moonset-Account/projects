import prisma from '$lib/server/prisma';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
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
								dish: {
									include: {
										station: true,
										category: true
									}
								}
							}
						}
					},
					orderBy: {
						createdAt: 'desc'
					}
				}
			}
		});

		const categories = await prisma.category.findMany({
			orderBy: { sortOrder: 'asc' },
			include: {
				dishes: {
					where: { isAvailable: true },
					orderBy: { sortOrder: 'asc' },
					include: {
						station: true
					}
				}
			}
		});

		const stations = await prisma.station.findMany({
			orderBy: { sortOrder: 'asc' }
		});

		return {
			tables,
			categories,
			stations
		};
	} catch (e) {
		console.error('Failed to load page data:', e);
		return {
			tables: [],
			categories: [],
			stations: [],
			error: '加载数据失败'
		};
	}
};
