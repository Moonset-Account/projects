import type { PageServerLoad } from './$types';
import { prisma } from '$lib/server/prisma';
import { PieceStatus } from '@prisma/client';

export const load: PageServerLoad = async () => {
	const artPieces = await prisma.artPiece.findMany({
		include: {
			glaze: true,
			temperaturePoints: {
				orderBy: { timeMinutes: 'asc' }
			}
		},
		orderBy: {
			createdAt: 'desc'
		}
	});

	const glazes = await prisma.glaze.findMany({
		orderBy: { name: 'asc' }
	});

	const pendingCount = artPieces.filter((p) => p.status === PieceStatus.PENDING).length;
	const inBatchCount = artPieces.filter((p) => p.status === PieceStatus.IN_BATCH).length;
	const completedCount = artPieces.filter((p) => p.status === PieceStatus.COMPLETED).length;

	return {
		artPieces,
		glazes,
		stats: {
			total: artPieces.length,
			pending: pendingCount,
			inBatch: inBatchCount,
			completed: completedCount
		}
	};
};
