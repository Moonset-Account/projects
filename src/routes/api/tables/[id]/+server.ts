import prisma from '$lib/server/prisma';
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const table = await prisma.table.findUnique({
			where: { id: params.id },
			include: {
				orders: {
					include: {
						items: {
							include: {
								dish: true
							}
						}
					},
					orderBy: {
						createdAt: 'desc'
					}
				}
			}
		});

		if (!table) {
			return error(404, { message: '桌台不存在' });
		}

		return json({ success: true, data: table });
	} catch (e) {
		console.error('Failed to fetch table:', e);
		return error(500, { message: '获取桌台数据失败' });
	}
};

export const PATCH: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const { status, currentGuestCount, notes } = body;

		const table = await prisma.table.update({
			where: { id: params.id },
			data: {
				...(status && { status }),
				...(currentGuestCount !== undefined && { currentGuestCount: parseInt(currentGuestCount) }),
				...(notes !== undefined && { notes })
			},
			include: {
				orders: {
					include: {
						items: {
							include: {
								dish: true
							}
						}
					}
				}
			}
		});

		return json({ success: true, data: table });
	} catch (e) {
		console.error('Failed to update table:', e);
		return error(500, { message: '更新桌台失败' });
	}
};
