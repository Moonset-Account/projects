import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { BookingStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		const roomId = url.searchParams.get('roomId');
		const dateStr = url.searchParams.get('date');

		let whereClause: Record<string, unknown> = {
			status: {
				in: ['PENDING', 'CONFIRMED']
			}
		};

		if (roomId) {
			whereClause.roomId = roomId;
		}

		if (dateStr) {
			const date = new Date(dateStr);
			const startOfDay = new Date(date.setHours(0, 0, 0, 0));
			const endOfDay = new Date(date.setHours(23, 59, 59, 999));

			whereClause.startTime = {
				gte: startOfDay
			};
			whereClause.endTime = {
				lte: endOfDay
			};
		}

		const bookings = await locals.prisma.booking.findMany({
			where: whereClause,
			include: {
				room: true,
				band: true
			},
			orderBy: {
				startTime: 'asc'
			}
		});

		return json({ success: true, data: bookings });
	} catch (error) {
		console.error('Error fetching bookings:', error);
		return json({ success: false, error: '获取预约列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const data = await request.json();

		const conflictingBookings = await locals.prisma.booking.findMany({
			where: {
				roomId: data.roomId,
				status: {
					in: ['PENDING', 'CONFIRMED']
				},
				AND: [
					{
						startTime: {
							lt: new Date(data.endTime)
						}
					},
					{
						endTime: {
							gt: new Date(data.startTime)
						}
					}
				]
			}
		});

		if (conflictingBookings.length > 0) {
			return json({ success: false, error: '该时段已被预约，请选择其他时间' }, { status: 400 });
		}

		const booking = await locals.prisma.booking.create({
			data: {
				roomId: data.roomId,
				bandId: data.bandId,
				startTime: new Date(data.startTime),
				endTime: new Date(data.endTime),
				totalCost: data.totalCost,
				depositUsed: data.depositUsed || 0,
				status: data.status || BookingStatus.PENDING,
				notes: data.notes
			},
			include: {
				room: true,
				band: true
			}
		});

		return json({ success: true, data: booking });
	} catch (error) {
		console.error('Error creating booking:', error);
		return json({ success: false, error: '创建预约失败' }, { status: 500 });
	}
};
