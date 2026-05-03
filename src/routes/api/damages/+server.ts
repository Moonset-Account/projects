import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { DamageSeverity, RepairStatus, GearStatus, RentalStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const repairStatus = url.searchParams.get('repairStatus') as RepairStatus | null;
		const severity = url.searchParams.get('severity') as DamageSeverity | null;
		const rentalId = url.searchParams.get('rentalId');
		const gearId = url.searchParams.get('gearId');
		
		const where: any = {};
		if (repairStatus) where.repairStatus = repairStatus;
		if (severity) where.severity = severity;
		if (rentalId) where.rentalId = rentalId;
		if (gearId) where.gearId = gearId;
		
		const damages = await prisma.damageReport.findMany({
			where,
			include: {
				rental: {
					include: {
						user: true
					}
				},
				gear: true
			},
			orderBy: { createdAt: 'desc' }
		});
		
		const processedDamages = damages.map((damage) => ({
			...damage,
			photos: damage.photos ? JSON.parse(damage.photos) : []
		}));
		
		return json({ success: true, data: processedDamages });
	} catch (error) {
		console.error('Error fetching damages:', error);
		return json({ success: false, error: '获取损坏报告列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();
		
		const damage = await prisma.damageReport.create({
			data: {
				rentalId: data.rentalId,
				gearId: data.gearId,
				description: data.description,
				severity: data.severity || DamageSeverity.MINOR,
				estimatedCost: data.estimatedCost,
				photos: data.photos ? JSON.stringify(data.photos) : null,
				repairStatus: data.repairStatus || RepairStatus.PENDING,
				notes: data.notes
			},
			include: {
				rental: {
					include: {
						user: true
					}
				},
				gear: true
			}
		});
		
		await prisma.gearItem.update({
			where: { id: data.gearId },
			data: {
				status: GearStatus.IN_REPAIR
			}
		});
		
		const processedDamage = {
			...damage,
			photos: damage.photos ? JSON.parse(damage.photos) : []
		};
		
		return json({ success: true, data: processedDamage });
	} catch (error) {
		console.error('Error creating damage report:', error);
		return json({ success: false, error: '创建损坏报告失败' }, { status: 500 });
	}
};
