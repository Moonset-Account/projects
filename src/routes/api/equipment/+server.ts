import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		const status = url.searchParams.get('status');
		const type = url.searchParams.get('type');

		let whereClause: Record<string, unknown> = {};

		if (status) {
			whereClause.status = status;
		}

		if (type) {
			whereClause.type = type;
		}

		const equipment = await locals.prisma.equipment.findMany({
			where: whereClause,
			include: {
				repairs: true,
				equipmentLoans: {
					include: {
						band: true,
						damages: true
					}
				}
			},
			orderBy: {
				name: 'asc'
			}
		});

		return json({ success: true, data: equipment });
	} catch (error) {
		console.error('Error fetching equipment:', error);
		return json({ success: false, error: '获取设备列表失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const data = await request.json();

		const equipment = await locals.prisma.equipment.create({
			data: {
				name: data.name,
				type: data.type,
				brand: data.brand,
				model: data.model,
				serialNumber: data.serialNumber,
				purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
				purchasePrice: data.purchasePrice,
				status: data.status || 'AVAILABLE',
				condition: data.condition,
				location: data.location,
				notes: data.notes
			}
		});

		return json({ success: true, data: equipment });
	} catch (error) {
		console.error('Error creating equipment:', error);
		return json({ success: false, error: '创建设备失败' }, { status: 500 });
	}
};
