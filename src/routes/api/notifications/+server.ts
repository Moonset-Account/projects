import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const unreadOnly = url.searchParams.get('unread') === 'true';
		
		const where: any = {};
		if (unreadOnly) {
			where.readAt = null;
		}

		const notifications = await prisma.notification.findMany({
			include: {
				artPiece: {
					include: {
						glaze: true
					}
				},
				batch: {
					include: {
						kiln: true
					}
				}
			},
			where,
			orderBy: {
				createdAt: 'desc'
			}
		});

		return json(notifications);
	} catch (error) {
		console.error('Error fetching notifications:', error);
		return json({ error: 'Failed to fetch notifications' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { type, recipient, message, artPieceId, batchId } = body;

		if (!type || !recipient || !message) {
			return json({ error: 'Type, recipient, and message are required' }, { status: 400 });
		}

		const notification = await prisma.notification.create({
			data: {
				type,
				recipient,
				message,
				artPieceId: artPieceId || null,
				batchId: batchId || null,
				sentAt: new Date()
			}
		});

		return json(notification, { status: 201 });
	} catch (error) {
		console.error('Error creating notification:', error);
		return json({ error: 'Failed to create notification' }, { status: 500 });
	}
};
