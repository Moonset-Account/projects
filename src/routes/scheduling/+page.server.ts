import type { PageServerLoad } from './$types';
import { prisma } from '$lib/server/prisma';
import { PieceStatus, BatchStatus } from '@prisma/client';

export const load: PageServerLoad = async () => {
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

	const pendingPieces = await prisma.artPiece.findMany({
		where: {
			status: PieceStatus.PENDING
		},
		include: {
			glaze: true,
			temperaturePoints: {
				orderBy: { timeMinutes: 'asc' }
			}
		},
		orderBy: {
			createdAt: 'asc'
		}
	});

	const kilns = await prisma.kiln.findMany({
		orderBy: { name: 'asc' }
	});

	const notifications = await prisma.notification.findMany({
		include: {
			artPiece: {
				include: { glaze: true }
			},
			batch: {
				include: { kiln: true }
			}
		},
		orderBy: { createdAt: 'desc' },
		take: 50
	});

	// Calculate stats
	const activeBatches = batches.filter((b) => 
		b.status === BatchStatus.PENDING || 
		b.status === BatchStatus.SCHEDULED || 
		b.status === BatchStatus.FIRING
	).length;

	const completedBatches = batches.filter((b) => 
		b.status === BatchStatus.COMPLETED
	).length;

	const unreadNotifications = notifications.filter((n) => !n.readAt).length;

	return {
		batches,
		pendingPieces,
		kilns,
		notifications,
		stats: {
			totalBatches: batches.length,
			activeBatches,
			completedBatches,
			pendingPieces: pendingPieces.length,
			unreadNotifications
		}
	};
};
