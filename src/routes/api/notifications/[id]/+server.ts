import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const { read } = body;

		const existingNotification = await prisma.notification.findUnique({
			where: { id: params.id }
		});

		if (!existingNotification) {
			return json({ error: 'Notification not found' }, { status: 404 });
		}

		const updatedNotification = await prisma.notification.update({
			where: { id: params.id },
			data: {
				readAt: read === false ? null : new Date()
			}
		});

		return json(updatedNotification);
	} catch (error) {
		console.error('Error updating notification:', error);
		return json({ error: 'Failed to update notification' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		const existingNotification = await prisma.notification.findUnique({
			where: { id: params.id }
		});

		if (!existingNotification) {
			return json({ error: 'Notification not found' }, { status: 404 });
		}

		await prisma.notification.delete({
			where: { id: params.id }
		});

		return json({ success: true, message: 'Notification deleted' });
	} catch (error) {
		console.error('Error deleting notification:', error);
		return json({ error: 'Failed to delete notification' }, { status: 500 });
	}
};
