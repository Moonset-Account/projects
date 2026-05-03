import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		const status = url.searchParams.get('status');
		const bandId = url.searchParams.get('bandId');

		let whereClause: Record<string, unknown> = {};

		if (status) {
			whereClause.status = status;
		}

		if (bandId) {
			whereClause.bandId = bandId;
		}

		const loans = await locals.prisma.equipmentLoan.findMany({
			where: whereClause,
			include: {
				equipment: true,
				band: true,
				booking: true,
				damages: true
			},
			orderBy: {
				checkoutTime: 'desc'
			}
		});

		return json({ success: true, data: loans });
	} catch (error) {
		console.error('Error fetching loans:', error);
		return json({ success: false, error: '获取借用记录失败' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request, locals }) => {
	try {
		const data = await request.json();

		const equipment = await locals.prisma.equipment.findUnique({
			where: { id: data.equipmentId }
		});

		if (!equipment) {
			return json({ success: false, error: '设备不存在' }, { status: 404 });
		}

		if (equipment.status !== 'AVAILABLE') {
			return json({ success: false, error: '该设备当前不可借用' }, { status: 400 });
		}

		const loan = await locals.prisma.equipmentLoan.create({
			data: {
				equipmentId: data.equipmentId,
				bookingId: data.bookingId || null,
				bandId: data.bandId,
				checkoutTime: new Date(data.checkoutTime),
				expectedReturn: new Date(data.expectedReturn),
				checkoutCondition: data.checkoutCondition,
				status: data.status || 'CHECKED_OUT',
				notes: data.notes
			},
			include: {
				equipment: true,
				band: true
			}
		});

		await locals.prisma.equipment.update({
			where: { id: data.equipmentId },
			data: { status: 'IN_USE' }
		});

		return json({ success: true, data: loan });
	} catch (error) {
		console.error('Error creating loan:', error);
		return json({ success: false, error: '创建借用记录失败' }, { status: 500 });
	}
};

export const PATCH: RequestHandler = async ({ request, locals, url }) => {
	try {
		const id = url.searchParams.get('id');
		if (!id) {
			return json({ success: false, error: '缺少借用记录 ID' }, { status: 400 });
		}

		const data = await request.json();

		const updateData: Record<string, unknown> = {};

		if (data.actualReturn !== undefined) updateData.actualReturn = data.actualReturn ? new Date(data.actualReturn) : null;
		if (data.returnCondition !== undefined) updateData.returnCondition = data.returnCondition;
		if (data.status !== undefined) updateData.status = data.status;
		if (data.notes !== undefined) updateData.notes = data.notes;

		const loan = await locals.prisma.equipmentLoan.update({
			where: { id },
			data: updateData,
			include: {
				equipment: true,
				band: true
			}
		});

		if (data.status === 'RETURNED' || (data.actualReturn && !data.status)) {
			await locals.prisma.equipment.update({
				where: { id: loan.equipmentId },
				data: { status: 'AVAILABLE' }
			});
		}

		return json({ success: true, data: loan });
	} catch (error) {
		console.error('Error updating loan:', error);
		return json({ success: false, error: '更新借用记录失败' }, { status: 500 });
	}
};
