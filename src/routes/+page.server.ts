import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	try {
		const [rooms, bands, todayBookings] = await Promise.all([
			locals.prisma.room.findMany({
				orderBy: { name: 'asc' }
			}),
			locals.prisma.band.findMany({
				orderBy: { name: 'asc' }
			}),
			locals.prisma.booking.findMany({
				where: {
					status: {
						in: ['PENDING', 'CONFIRMED']
					}
				},
				include: {
					room: true,
					band: true
				},
				orderBy: {
					startTime: 'asc'
				}
			})
		]);

		return {
			rooms,
			bands,
			todayBookings,
			success: true
		};
	} catch (error) {
		console.error('Error loading booking page:', error);
		return {
			rooms: [],
			bands: [],
			todayBookings: [],
			success: false,
			error: '加载数据失败'
		};
	}
};
