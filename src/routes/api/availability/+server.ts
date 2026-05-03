import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { RentalStatus, GearStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const gearId = url.searchParams.get('gearId');
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');
		
		if (!gearId || !startDate || !endDate) {
			return json({ 
				success: false, 
				error: '缺少必要参数: gearId, startDate, endDate' 
			}, { status: 400 });
		}
		
		const start = new Date(startDate);
		const end = new Date(endDate);
		
		const gear = await prisma.gearItem.findUnique({
			where: { id: gearId }
		});
		
		if (!gear) {
			return json({ success: false, error: '装备不存在' }, { status: 404 });
		}
		
		if (gear.status !== GearStatus.AVAILABLE && gear.status !== GearStatus.RENTED) {
			return json({
				success: true,
				data: {
					available: false,
					reason: `装备当前状态: ${gear.status}`,
					conflicts: []
				}
			});
		}
		
		const conflictingRentals = await prisma.rentalItem.findMany({
			where: {
				gearId,
				rental: {
					status: { in: [RentalStatus.PENDING, RentalStatus.CONFIRMED, RentalStatus.ACTIVE] },
					AND: [
						{ startDate: { lte: end } },
						{ endDate: { gte: start } }
					]
				}
			},
			include: {
				rental: {
					select: {
						id: true,
						startDate: true,
						endDate: true,
						status: true
					}
				}
			}
		});
		
		const isAvailable = conflictingRentals.length === 0;
		
		return json({
			success: true,
			data: {
				available: isAvailable,
				reason: isAvailable ? '可用' : '在所选日期已被预订',
				conflicts: conflictingRentals.map(r => ({
					rentalId: r.rental.id,
					startDate: r.rental.startDate,
					endDate: r.rental.endDate,
					status: r.rental.status
				}))
			}
		});
	} catch (error) {
		console.error('Error checking availability:', error);
		return json({ success: false, error: '检查可用性失败' }, { status: 500 });
	}
};
