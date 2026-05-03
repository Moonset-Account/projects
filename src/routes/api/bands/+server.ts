import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ locals }) => {
	try {
		const bands = await locals.prisma.band.findMany({
			include: {
				bookings: true,
				equipmentLoans: true
			},
			orderBy: {
				name: 'asc'
			}
		});
		return json({ success: true, data: bands });
	} catch (error) {
		console.error('Error fetching bands:', error);
		return json({ success: false, error: '获取乐队列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const data = await request.json();
		const band = await locals.prisma.band.create({
			data: {
				name: data.name,
				members: data.members || [],
				contactName: data.contactName,
				contactPhone: data.contactPhone,
				email: data.email,
				depositPaid: data.depositPaid || 0,
				notes: data.notes
			}
		});
		return json({ success: true, data: band });
	} catch (error) {
		console.error('Error creating band:', error);
		return json({ success: false, error: '创建乐队失败' }, { status: 500 });
	}
};
