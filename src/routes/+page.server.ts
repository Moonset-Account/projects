import type { PageServerLoad } from './$types';
import prisma from '$lib/prisma';

export const load: PageServerLoad = async () => {
	try {
		const [gear, packages, rentals] = await Promise.all([
			prisma.gearItem.findMany({
				orderBy: { createdAt: 'desc' }
			}),
			prisma.gearPackage.findMany({
				where: { isActive: true },
				include: {
					items: {
						include: {
							gear: true
						}
					}
				},
				orderBy: { createdAt: 'desc' }
			}),
			prisma.rental.findMany({
				where: {
					status: { in: ['PENDING', 'CONFIRMED', 'ACTIVE'] }
				},
				include: {
					user: true
				}
			})
		]);

		return {
			initialGear: gear,
			initialPackages: packages,
			initialRentals: rentals
		};
	} catch (error) {
		console.error('Error loading page data:', error);
		return {
			initialGear: [],
			initialPackages: [],
			initialRentals: []
		};
	}
};
