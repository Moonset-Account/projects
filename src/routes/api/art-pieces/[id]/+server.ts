import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import { PieceStatus } from '@prisma/client';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const artPiece = await prisma.artPiece.findUnique({
			where: { id: params.id },
			include: {
				glaze: true,
				temperaturePoints: {
					orderBy: { timeMinutes: 'asc' }
				}
			}
		});

		if (!artPiece) {
			return json({ error: 'Art piece not found' }, { status: 404 });
		}

		return json(artPiece);
	} catch (error) {
		console.error('Error fetching art piece:', error);
		return json({ error: 'Failed to fetch art piece' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();

		const {
			title,
			studentName,
			description,
			glazeId,
			targetTemp,
			weight,
			width,
			height,
			depth,
			photos,
			riskNotes,
			status,
			batchId,
			temperaturePoints
		} = body;

		const existingPiece = await prisma.artPiece.findUnique({
			where: { id: params.id }
		});

		if (!existingPiece) {
			return json({ error: 'Art piece not found' }, { status: 404 });
		}

		const updatedPiece = await prisma.$transaction(async (tx) => {
			const piece = await tx.artPiece.update({
				where: { id: params.id },
				data: {
					title: title || existingPiece.title,
					studentName: studentName || existingPiece.studentName,
					description: description !== undefined ? description : existingPiece.description,
					glazeId: glazeId !== undefined ? (glazeId || null) : existingPiece.glazeId,
					targetTemp: targetTemp || existingPiece.targetTemp,
					weight: weight !== undefined ? (weight ? parseFloat(weight) : null) : existingPiece.weight,
					width: width !== undefined ? (width ? parseFloat(width) : null) : existingPiece.width,
					height: height !== undefined ? (height ? parseFloat(height) : null) : existingPiece.height,
					depth: depth !== undefined ? (depth ? parseFloat(depth) : null) : existingPiece.depth,
					photos: photos !== undefined ? photos : existingPiece.photos,
					riskNotes: riskNotes !== undefined ? riskNotes : existingPiece.riskNotes,
					status: status || existingPiece.status,
					batchId: batchId !== undefined ? (batchId || null) : existingPiece.batchId
				}
			});

			if (temperaturePoints && temperaturePoints.length > 0) {
				await tx.temperaturePoint.deleteMany({
					where: { artPieceId: params.id }
				});

				await tx.temperaturePoint.createMany({
					data: temperaturePoints.map((tp: { timeMinutes: number; temperature: number; description?: string | null }) => ({
						artPieceId: piece.id,
						timeMinutes: tp.timeMinutes,
						temperature: tp.temperature,
						description: tp.description
					}))
				});
			}

			return piece;
		});

		const result = await prisma.artPiece.findUnique({
			where: { id: updatedPiece.id },
			include: {
				glaze: true,
				temperaturePoints: {
					orderBy: { timeMinutes: 'asc' }
				}
			}
		});

		return json(result);
	} catch (error) {
		console.error('Error updating art piece:', error);
		return json({ error: 'Failed to update art piece' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		const existingPiece = await prisma.artPiece.findUnique({
			where: { id: params.id }
		});

		if (!existingPiece) {
			return json({ error: 'Art piece not found' }, { status: 404 });
		}

		await prisma.$transaction(async (tx) => {
			await tx.temperaturePoint.deleteMany({
				where: { artPieceId: params.id }
			});
			await tx.notification.deleteMany({
				where: { artPieceId: params.id }
			});
			await tx.artPiece.delete({
				where: { id: params.id }
			});
		});

		return json({ success: true, message: 'Art piece deleted' });
	} catch (error) {
		console.error('Error deleting art piece:', error);
		return json({ error: 'Failed to delete art piece' }, { status: 500 });
	}
};
