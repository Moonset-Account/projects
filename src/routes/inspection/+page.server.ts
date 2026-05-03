import type { PageServerLoad } from './$types';
import prisma from '$lib/prisma';

export const load: PageServerLoad = async () => {
	try {
		const [rentals, damages, gear] = await Promise.all([
			prisma.rental.findMany({
				where: {
					status: 'ACTIVE'
				},
				include: {
					user: true,
					items: {
						include: {
							gear: true
						}
					}
				},
				orderBy: { createdAt: 'desc' }
			}),
			prisma.damageReport.findMany({
				include: {
					rental: {
						include: {
							user: true
						}
					},
					gear: true
				},
				orderBy: { createdAt: 'desc' }
			}),
			prisma.gearItem.findMany()
		]);

		const processedDamages = damages.map((damage) => ({
			...damage,
			photos: damage.photos ? JSON.parse(damage.photos) : []
		}));

		const inventoryStats = {
			total: gear.length,
			available: gear.filter(g => g.status === 'AVAILABLE').length,
			rented: gear.filter(g => g.status === 'RENTED').length,
			inRepair: gear.filter(g => g.status === 'IN_REPAIR').length,
			lost: gear.filter(g => g.status === 'LOST').length
		};

		return {
			initialRentals: rentals,
			initialDamages: processedDamages,
			initialInventoryStats: inventoryStats
		};
	} catch (error) {
		console.error('Error loading inspection page:', error);
		return {
			initialRentals: [],
			initialDamages: [],
			initialInventoryStats: {
				total: 0,
				available: 0,
				rented: 0,
				inRepair: 0,
				lost: 0
			}
		};
	}
};
