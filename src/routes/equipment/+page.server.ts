import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	try {
		const [equipment, repairs, loans, bands] = await Promise.all([
			locals.prisma.equipment.findMany({
				include: {
					repairs: true,
					equipmentLoans: {
						include: {
							band: true
						}
					}
				},
				orderBy: {
					name: 'asc'
				}
			}),
			locals.prisma.repairRecord.findMany({
				include: {
					equipment: true
				},
				orderBy: {
					reportedDate: 'desc'
				}
			}),
			locals.prisma.equipmentLoan.findMany({
				include: {
					equipment: true,
					band: true,
					damages: true
				},
				orderBy: {
					checkoutTime: 'desc'
				}
			}),
			locals.prisma.band.findMany({
				orderBy: {
					name: 'asc'
				}
			})
		]);

		return {
			equipment,
			repairs,
			loans,
			bands,
			success: true
		};
	} catch (error) {
		console.error('Error loading equipment page:', error);
		return {
			equipment: [],
			repairs: [],
			loans: [],
			bands: [],
			success: false,
			error: '加载数据失败'
		};
	}
};
