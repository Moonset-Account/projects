import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { RentalStatus, GearStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const rental = await prisma.rental.findUnique({
			where: { id: params.id },
			include: {
				user: true,
				items: {
					include: {
						gear: true
					}
				},
				damages: true
			}
		});
		
		if (!rental) {
			return json({ success: false, error: '租赁订单不存在' }, { status: 404 });
		}
		
		return json({ success: true, data: rental });
	} catch (error) {
		console.error('Error fetching rental:', error);
		return json({ success: false, error: '获取租赁订单信息失败' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const data = await request.json();
		
		const rental = await prisma.rental.findUnique({
			where: { id: params.id }
		});
		
		if (!rental) {
			return json({ success: false, error: '租赁订单不存在' }, { status: 404 });
		}
		
		const updateData: any = {};
		if (data.status !== undefined) updateData.status = data.status;
		if (data.depositPaid !== undefined) updateData.depositPaid = data.depositPaid;
		if (data.notes !== undefined) updateData.notes = data.notes;
		if (data.startDate) updateData.startDate = new Date(data.startDate);
		if (data.endDate) updateData.endDate = new Date(data.endDate);
		
		const updatedRental = await prisma.rental.update({
			where: { id: params.id },
			data: updateData,
			include: {
				user: true,
				items: {
					include: {
						gear: true
					}
				},
				damages: true
			}
		});
		
		return json({ success: true, data: updatedRental });
	} catch (error) {
		console.error('Error updating rental:', error);
		return json({ success: false, error: '更新租赁订单失败' }, { status: 500 });
	}
};
