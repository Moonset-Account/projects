import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { RequestHandler } from './$types';
import { RentalStatus, GearStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const status = url.searchParams.get('status') as RentalStatus | null;
		const userId = url.searchParams.get('userId');
		
		const where: any = {};
		if (status) where.status = status;
		if (userId) where.userId = userId;
		
		const rentals = await prisma.rental.findMany({
			where,
			include: {
				user: true,
				items: {
					include: {
						gear: true
					}
				},
				damages: true
			},
			orderBy: { createdAt: 'desc' }
		});
		
		return json({ success: true, data: rentals });
	} catch (error) {
		console.error('Error fetching rentals:', error);
		return json({ success: false, error: '获取租赁列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();
		
		let user;
		if (data.userId) {
			user = await prisma.user.findUnique({
				where: { id: data.userId }
			});
		}
		
		if (!user) {
			user = await prisma.user.create({
				data: {
					name: data.userName || '匿名用户',
					phone: data.userPhone || '',
					email: data.userEmail
				}
			});
		}
		
		const startDate = new Date(data.startDate);
		const endDate = new Date(data.endDate);
		
		for (const item of data.items) {
			const conflictingRentals = await prisma.rentalItem.findMany({
				where: {
					gearId: item.gearId,
					rental: {
						status: { in: [RentalStatus.PENDING, RentalStatus.CONFIRMED, RentalStatus.ACTIVE] },
						AND: [
							{ startDate: { lte: endDate } },
							{ endDate: { gte: startDate } }
						]
					}
				},
				include: { rental: true }
			});
			
			if (conflictingRentals.length > 0) {
				const gear = await prisma.gearItem.findUnique({
					where: { id: item.gearId }
				});
				
				return json({
					success: false,
					error: `${gear?.name} 在所选日期已被预订`,
					conflicts: conflictingRentals.map(r => ({
						rentalId: r.rental.id,
						startDate: r.rental.startDate,
						endDate: r.rental.endDate
					}))
				}, { status: 400 });
			}
		}
		
		const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
		let totalPrice = 0;
		let totalDeposit = 0;
		
		const rentalItemsData = [];
		for (const item of data.items) {
			const gear = await prisma.gearItem.findUnique({
				where: { id: item.gearId }
			});
			
			if (!gear) continue;
			
			const subtotal = gear.pricePerDay * item.quantity * days;
			totalPrice += subtotal;
			totalDeposit += gear.deposit * item.quantity;
			
			rentalItemsData.push({
				gearId: item.gearId,
				quantity: item.quantity,
				pricePerDay: gear.pricePerDay,
				subtotal
			});
		}
		
		if (data.packageDiscount) {
			totalPrice = totalPrice * data.packageDiscount;
		}
		
		const rental = await prisma.rental.create({
			data: {
				userId: user.id,
				startDate,
				endDate,
				status: data.status || RentalStatus.PENDING,
				totalPrice,
				totalDeposit,
				depositPaid: data.depositPaid || false,
				notes: data.notes,
				items: {
					create: rentalItemsData
				}
			},
			include: {
				user: true,
				items: {
					include: {
						gear: true
					}
				}
			}
		});
		
		return json({ success: true, data: rental });
	} catch (error) {
		console.error('Error creating rental:', error);
		return json({ success: false, error: '创建租赁订单失败' }, { status: 500 });
	}
};
