import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		const equipmentId = url.searchParams.get('equipmentId');
		const status = url.searchParams.get('status');

		let whereClause: Record<string, unknown> = {};

		if (equipmentId) {
			whereClause.equipmentId = equipmentId;
		}

		if (status) {
			whereClause.status = status;
		}

		const repairs = await locals.prisma.repairRecord.findMany({
			where: whereClause,
			include: {
				equipment: true
			},
			orderBy: {
				reportedDate: 'desc'
			}
		});

		return json({ success: true, data: repairs });
	} catch (error) {
		console.error('Error fetching repairs:', error);
		return json({ success: false, error: '获取维修记录失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const data = await request.json();

		const repair = await locals.prisma.repairRecord.create({
			data: {
				equipmentId: data.equipmentId,
				reportedDate: new Date(data.reportedDate),
				repairedDate: data.repairedDate ? new Date(data.repairedDate) : null,
				issueDescription: data.issueDescription,
				repairDetails: data.repairDetails,
				repairCost: data.repairCost,
				responsibleBand: data.responsibleBand,
				status: data.status || 'PENDING',
				photos: data.photos || [],
				notes: data.notes
			},
			include: {
				equipment: true
			}
		});

		return json({ success: true, data: repair });
	} catch (error) {
		console.error('Error creating repair:', error);
		return json({ success: false, error: '创建维修记录失败' }, { status: 500 });
	}
};

export const PATCH: RequestHandler = async ({ request, locals, url }) => {
	try {
		const id = url.searchParams.get('id');
		if (!id) {
			return json({ success: false, error: '缺少维修记录 ID' }, { status: 400 });
		}

		const data = await request.json();

		const updateData: Record<string, unknown> = {};

		if (data.status !== undefined) updateData.status = data.status;
		if (data.repairedDate !== undefined) updateData.repairedDate = data.repairedDate ? new Date(data.repairedDate) : null;
		if (data.repairDetails !== undefined) updateData.repairDetails = data.repairDetails;
		if (data.repairCost !== undefined) updateData.repairCost = data.repairCost;
		if (data.notes !== undefined) updateData.notes = data.notes;

		const repair = await locals.prisma.repairRecord.update({
			where: { id },
			data: updateData,
			include: {
				equipment: true
			}
		});

		return json({ success: true, data: repair });
	} catch (error) {
		console.error('Error updating repair:', error);
		return json({ success: false, error: '更新维修记录失败' }, { status: 500 });
	}
};
