import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const gear = await prisma.gearItem.findUnique({
			where: { id: params.id },
			include: {
				rentalItems: {
					include: {
						rental: true
					}
				},
				damages: true
			}
		});
		
		if (!gear) {
			return json({ success: false, error: '装备不存在' }, { status: 404 });
		}
		
		return json({ success: true, data: gear });
	} catch (error) {
		console.error('Error fetching gear:', error);
		return json({ success: false, error: '获取装备信息失败' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const data = await request.json();
		
		const gear = await prisma.gearItem.update({
			where: { id: params.id },
			data: {
				name: data.name,
				description: data.description,
				type: data.type,
				pricePerDay: data.pricePerDay,
				deposit: data.deposit,
				status: data.status,
				sku: data.sku,
				imageUrl: data.imageUrl,
				condition: data.condition
			}
		});
		
		return json({ success: true, data: gear });
	} catch (error) {
		console.error('Error updating gear:', error);
		return json({ success: false, error: '更新装备信息失败' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		await prisma.gearItem.delete({
			where: { id: params.id }
		});
		
		return json({ success: true });
	} catch (error) {
		console.error('Error deleting gear:', error);
		return json({ success: false, error: '删除装备失败' }, { status: 500 });
	}
};
