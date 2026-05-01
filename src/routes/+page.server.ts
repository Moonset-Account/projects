import { prisma } from '$lib';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [services, stations, pendingOrders, inProgressOrders] = await Promise.all([
		prisma.serviceItem.findMany({
			where: { isActive: true },
			orderBy: { price: 'asc' }
		}),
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
		})
	]);

	return {
		services,
		stations,
		pendingOrders,
		inProgressOrders
	};
};
