import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ locals }) => {
	try {
		const rooms = await locals.prisma.room.findMany({
			include: {
				bookings: {
					where: {
						status: {
							in: ['PENDING', 'CONFIRMED']
						}
					}
				}
			},
			orderBy: {
				name: 'asc'
			}
		});
		return json({ success: true, data: rooms });
	} catch (error) {
		console.error('Error fetching rooms:', error);
		return json({ success: false, error: '获取房间列表失败' }, { status: 500 });
	}
};
