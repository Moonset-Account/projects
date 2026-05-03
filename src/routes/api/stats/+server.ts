import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { 
	GearStatus, 
	RentalStatus, 
	RepairStatus,
	DamageSeverity
} from '@prisma/client';
import { 
	startOfMonth, 
	endOfMonth, 
	subMonths, 
	format, 
	isWithinInterval 
} from 'date-fns';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const months = parseInt(url.searchParams.get('months') || '6');
		
		const inventoryStats = await prisma.gearItem.groupBy({
			by: ['status'],
			_count: {
				status: true
			}
		});
		
		const inventory = {
			total: 0,
			available: 0,
			rented: 0,
			inRepair: 0,
			lost: 0
		};
		
		for (const stat of inventoryStats) {
			const count = stat._count.status;
			inventory.total += count;
			switch (stat.status) {
				case GearStatus.AVAILABLE:
					inventory.available = count;
					break;
				case GearStatus.RENTED:
					inventory.rented = count;
					break;
				case GearStatus.IN_REPAIR:
					inventory.inRepair = count;
					break;
				case GearStatus.LOST:
					inventory.lost = count;
					break;
			}
		}
		
		const repairStats = await prisma.damageReport.groupBy({
			by: ['repairStatus'],
			_count: {
				repairStatus: true
			}
		});
		
		const repairs = {
			pending: 0,
			inProgress: 0,
			completed: 0,
			declined: 0
		};
		
		for (const stat of repairStats) {
			switch (stat.repairStatus) {
				case RepairStatus.PENDING:
					repairs.pending = stat._count.repairStatus;
					break;
				case RepairStatus.IN_PROGRESS:
					repairs.inProgress = stat._count.repairStatus;
					break;
				case RepairStatus.COMPLETED:
					repairs.completed = stat._count.repairStatus;
					break;
				case RepairStatus.DECLINED:
					repairs.declined = stat._count.repairStatus;
					break;
			}
		}
		
		const turnoverStats = [];
		for (let i = months - 1; i >= 0; i--) {
			const month = subMonths(new Date(), i);
			const monthStart = startOfMonth(month);
			const monthEnd = endOfMonth(month);
			
			const rentals = await prisma.rental.findMany({
				where: {
					createdAt: {
						gte: monthStart,
						lte: monthEnd
					},
					status: {
						not: RentalStatus.CANCELLED
					}
				},
				select: {
					id: true,
					totalPrice: true,
					damages: true
				}
			});
			
			turnoverStats.push({
				month: format(month, 'yyyy-MM'),
				rentals: rentals.length,
				revenue: rentals.reduce((sum, r) => sum + r.totalPrice, 0),
				damages: rentals.reduce((sum, r) => sum + r.damages.length, 0)
			});
		}
		
		const severityStats = await prisma.damageReport.groupBy({
			by: ['severity'],
			_count: {
				severity: true
			}
		});
		
		const severity = {
			minor: 0,
			moderate: 0,
			severe: 0,
			critical: 0
		};
		
		for (const stat of severityStats) {
			switch (stat.severity) {
				case DamageSeverity.MINOR:
					severity.minor = stat._count.severity;
					break;
				case DamageSeverity.MODERATE:
					severity.moderate = stat._count.severity;
					break;
				case DamageSeverity.SEVERE:
					severity.severe = stat._count.severity;
					break;
				case DamageSeverity.CRITICAL:
					severity.critical = stat._count.severity;
					break;
			}
		}
		
		return json({
			success: true,
			data: {
				inventory,
				repairs,
				turnover: turnoverStats,
				severity
			}
		});
	} catch (error) {
		console.error('Error fetching stats:', error);
		return json({ success: false, error: '获取统计数据失败' }, { status: 500 });
	}
};
