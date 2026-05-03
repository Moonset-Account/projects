import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const isActive = url.searchParams.get('isActive');
		
		const where: any = {};
		if (isActive !== null) where.isActive = isActive === 'true';
		
		const packages = await prisma.gearPackage.findMany({
			where,
			include: {
				items: {
					include: {
						gear: true
					}
				}
			},
			orderBy: { createdAt: 'desc' }
		});
		
		return json({ success: true, data: packages });
	} catch (error) {
		console.error('Error fetching packages:', error);
		return json({ success: false, error: '获取套餐列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();
		
		const pkg = await prisma.gearPackage.create({
			data: {
				name: data.name,
				description: data.description,
				discountRate: data.discountRate || 0.9,
				imageUrl: data.imageUrl,
				isActive: data.isActive !== false
			}
		});
		
		if (data.items && data.items.length > 0) {
			await prisma.packageItem.createMany({
				data: data.items.map((item: { gearId: string; quantity?: number }) => ({
					packageId: pkg.id,
					gearId: item.gearId,
					quantity: item.quantity || 1
				}))
			});
		}
		
		const packageWithItems = await prisma.gearPackage.findUnique({
			where: { id: pkg.id },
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
		console.error('Error creating package:', error);
		return json({ success: false, error: '创建套餐失败' }, { status: 500 });
	}
};
