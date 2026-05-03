import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const pkg = await prisma.gearPackage.findUnique({
			where: { id: params.id },
			include: {
				items: {
					include: {
						gear: true
					}
				}
			}
		});
		
		if (!pkg) {
			return json({ success: false, error: '套餐不存在' }, { status: 404 });
		}
		
		return json({ success: true, data: pkg });
	} catch (error) {
		console.error('Error fetching package:', error);
		return json({ success: false, error: '获取套餐信息失败' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const data = await request.json();
		
		await prisma.gearPackage.update({
			where: { id: params.id },
			data: {
				name: data.name,
				description: data.description,
				discountRate: data.discountRate,
				imageUrl: data.imageUrl,
				isActive: data.isActive
			}
		});
		
		if (data.items) {
			await prisma.packageItem.deleteMany({
				where: { packageId: params.id }
			});
			
			if (data.items.length > 0) {
				await prisma.packageItem.createMany({
					data: data.items.map((item: { gearId: string; quantity?: number }) => ({
						packageId: params.id,
						gearId: item.gearId,
						quantity: item.quantity || 1
					}))
				});
			}
		}
		
		const packageWithItems = await prisma.gearPackage.findUnique({
			where: { id: params.id },
			include: {
				items: {
					include: {
						gear: true
					}
				}
			}
		});
		
		return json({ success: true, data: packageWithItems });
	} catch (error) {
		console.error('Error updating package:', error);
		return json({ success: false, error: '更新套餐信息失败' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		await prisma.gearPackage.delete({
			where: { id: params.id }
		});
		
		return json({ success: true });
	} catch (error) {
		console.error('Error deleting package:', error);
		return json({ success: false, error: '删除套餐失败' }, { status: 500 });
	}
};
