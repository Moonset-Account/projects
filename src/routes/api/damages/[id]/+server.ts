import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { RepairStatus, GearStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const damage = await prisma.damageReport.findUnique({
			where: { id: params.id },
			include: {
				rental: {
					include: {
						user: true
					}
				},
				gear: true
			}
		});
		
		if (!damage) {
			return json({ success: false, error: '损坏报告不存在' }, { status: 404 });
		}
		
		const processedDamage = {
			...damage,
			photos: damage.photos ? JSON.parse(damage.photos) : []
		};
		
		return json({ success: true, data: processedDamage });
	} catch (error) {
		console.error('Error fetching damage report:', error);
		return json({ success: false, error: '获取损坏报告信息失败' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const data = await request.json();
		
		const damage = await prisma.damageReport.findUnique({
			where: { id: params.id }
		});
		
		if (!damage) {
			return json({ success: false, error: '损坏报告不存在' }, { status: 404 });
		}
		
		const updateData: any = {
			description: data.description,
			severity: data.severity,
			estimatedCost: data.estimatedCost,
			repairStatus: data.repairStatus,
			notes: data.notes
		};
		
		if (data.photos !== undefined) {
			updateData.photos = JSON.stringify(data.photos);
		}
		
		if (data.repairStatus === RepairStatus.COMPLETED) {
			await prisma.gearItem.update({
				where: { id: damage.gearId },
				data: {
					status: GearStatus.AVAILABLE
				}
			});
		}
		
		const updatedDamage = await prisma.damageReport.update({
			where: { id: params.id },
			data: updateData,
			include: {
				rental: {
					include: {
						user: true
					}
				},
				gear: true
			}
		});
		
		const processedDamage = {
			...updatedDamage,
			photos: updatedDamage.photos ? JSON.parse(updatedDamage.photos) : []
		};
		
		return json({ success: true, data: processedDamage });
	} catch (error) {
		console.error('Error updating damage report:', error);
		return json({ success: false, error: '更新损坏报告失败' }, { status: 500 });
	}
};
