import { json, error } from '@sveltejs/kit';
import { prisma } from '$lib';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const plateNumber = url.searchParams.get('plateNumber');
		const cardNumber = url.searchParams.get('cardNumber');

		if (plateNumber) {
			const membership = await prisma.membershipCard.findUnique({
				where: { plateNumber: plateNumber.toUpperCase() },
				include: {
					orders: {
						orderBy: { createdAt: 'desc' },
						take: 5
					}
				}
			});

			if (!membership) {
				return json({ exists: false, data: null });
			}

			return json({ exists: true, data: membership });
		}

		if (cardNumber) {
			const membership = await prisma.membershipCard.findUnique({
				where: { cardNumber: cardNumber.toUpperCase() },
				include: {
					orders: {
						orderBy: { createdAt: 'desc' },
						take: 5
					}
				}
			});

			if (!membership) {
				return json({ exists: false, data: null });
			}

			return json({ exists: true, data: membership });
		}

		const memberships = await prisma.membershipCard.findMany({
			orderBy: { createdAt: 'desc' }
		});

		return json(memberships);
	} catch (e) {
		console.error('Error fetching memberships:', e);
		return error(500, '获取月卡信息失败');
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();

		const membership = await prisma.membershipCard.create({
			data: {
				cardNumber: data.cardNumber.toUpperCase(),
				plateNumber: data.plateNumber.toUpperCase(),
				ownerName: data.ownerName,
				phone: data.phone,
				totalTimes: data.totalTimes,
				usedTimes: 0,
				status: 'ACTIVE',
				validFrom: new Date(data.validFrom),
				validTo: new Date(data.validTo)
			}
		});

		return json(membership);
	} catch (e) {
		console.error('Error creating membership:', e);
		return error(500, '创建月卡失败');
	}
};
