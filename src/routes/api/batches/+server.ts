import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import { BatchStatus, PieceStatus, NotificationType } from '@prisma/client';

export const GET: RequestHandler = async () => {
	try {
		const batches = await prisma.batch.findMany({
			include: {
				kiln: true,
				pieces: {
					include: {
						glaze: true,
						temperaturePoints: {
							orderBy: { timeMinutes: 'asc' }
						}
					}
				},
				notifications: {
					orderBy: { createdAt: 'desc' }
				}
			},
			orderBy: {
				createdAt: 'desc'
			}
		});

		return json(batches);
	} catch (error) {
		console.error('Error fetching batches:', error);
		return json({ error: 'Failed to fetch batches' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { name, kilnId, scheduledAt } = body;

		if (!name || !kilnId) {
			return json({ error: 'Name and kilnId are required' }, { status: 400 });
		}

		const batch = await prisma.batch.create({
			data: {
				name,
				kilnId,
				status: BatchStatus.PENDING,
				scheduledAt: scheduledAt ? new Date(scheduledAt) : null
			}
		});

		const createdBatch = await prisma.batch.findUnique({
			where: { id: batch.id },
			include: {
				kiln: true,
				pieces: {
					include: {
						glaze: true,
						temperaturePoints: true
					}
				}
			}
		});

		return json(createdBatch, { status: 201 });
	} catch (error) {
		console.error('Error creating batch:', error);
		return json({ error: 'Failed to create batch' }, { status: 500 });
	}
};
