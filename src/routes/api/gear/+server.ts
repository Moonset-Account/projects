import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { GearStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const status = url.searchParams.get('status') as GearStatus | null;
		const type = url.searchParams.get('type');
		
		const where: any = {};
		if (status) where.status = status;
		if (type) where.type = type;
		
		const gear = await prisma.gearItem.findMany({
			where,
			orderBy: { createdAt: 'desc' }
		});
		
		return json({ success: true, data: gear });
	} catch (error) {
		console.error('Error fetching gear:', error);
		return json({ success: false, error: '获取装备列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();
		
		const gear = await prisma.gearItem.create({
			data: {
				name: data.name,
				description: data.description,
				type: data.type,
				pricePerDay: data.pricePerDay,
				deposit: data.deposit,
				status: data.status || GearStatus.AVAILABLE,
				sku: data.sku,
				imageUrl: data.imageUrl,
				condition: data.condition
			}
		});
		
		return json({ success: true, data: gear });
	} catch (error) {
		console.error('Error creating gear:', error);
		return json({ success: false, error: '创建装备失败' }, { status: 500 });
	}
};
