import { prisma } from '$lib';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [stations, pendingOrders, inProgressOrders, completedToday] = await Promise.all([
		prisma.station.findMany({
			include: {
				order: {
					include: {
						serviceItem: true,
						membershipCard: true
					}
				}
			},
			orderBy: { name: 'asc' }
		}),
		prisma.order.findMany({
			where: { status: 'PENDING' },
			include: {
				serviceItem: true,
				membershipCard: true
			},
			orderBy: { queuePosition: 'asc' }
		}),
		prisma.order.findMany({
			where: { status: 'IN_PROGRESS' },
			include: {
				serviceItem: true,
				station: true,
				membershipCard: true
			},
			orderBy: { actualStart: 'asc' }
		}),
		prisma.order.count({
			where: {
				status: 'COMPLETED',
				createdAt: {
					gte: new Date(new Date().setHours(0, 0, 0, 0))
				}
			}
		})
	]);

	return {
		stations,
		pendingOrders,
		inProgressOrders,
		completedToday
	};
};
