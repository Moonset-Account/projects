import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import { BatchStatus, PieceStatus, NotificationType } from '@prisma/client';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const batch = await prisma.batch.findUnique({
			where: { id: params.id },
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
			}
		});

		if (!batch) {
			return json({ error: 'Batch not found' }, { status: 404 });
		}

		return json(batch);
	} catch (error) {
		console.error('Error fetching batch:', error);
		return json({ error: 'Failed to fetch batch' }, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ params, request }) => {
	try {
		const body = await request.json();
		const { name, status, scheduledAt, kilnId, pieceIdsToAdd, pieceIdsToRemove, addNotification } = body;

		const existingBatch = await prisma.batch.findUnique({
			where: { id: params.id },
			include: {
				kiln: true,
				pieces: true
			}
		});

		if (!existingBatch) {
			return json({ error: 'Batch not found' }, { status: 404 });
		}

		const updatedBatch = await prisma.$transaction(async (tx) => {
			const updateData: any = {};
			if (name) updateData.name = name;
			if (kilnId) updateData.kilnId = kilnId;
			if (scheduledAt) updateData.scheduledAt = new Date(scheduledAt);
			if (status) {
				updateData.status = status;
				
				if (status === BatchStatus.FIRING) {
					updateData.startedAt = new Date();
				} else if (status === BatchStatus.COMPLETED) {
					updateData.completedAt = new Date();
				}
			}

			const batch = await tx.batch.update({
				where: { id: params.id },
				data: updateData
			});

			// Add pieces to batch
			if (pieceIdsToAdd && pieceIdsToAdd.length > 0) {
				await tx.artPiece.updateMany({
					where: { id: { in: pieceIdsToAdd } },
					data: {
						batchId: params.id,
						status: PieceStatus.IN_BATCH
					}
				});

				// Create notifications for added pieces
				if (addNotification) {
					const pieces = await tx.artPiece.findMany({
						where: { id: { in: pieceIdsToAdd } }
					});

					for (const piece of pieces) {
						await tx.notification.create({
							data: {
								type: NotificationType.BATCH_SCHEDULED,
								recipient: piece.studentName,
								message: `您的作品《${piece.title}》已安排在 ${batch.name}`,
								sentAt: new Date(),
								batchId: params.id,
								artPieceId: piece.id
							}
						});
					}
				}
			}

			// Remove pieces from batch
			if (pieceIdsToRemove && pieceIdsToRemove.length > 0) {
				await tx.artPiece.updateMany({
					where: { id: { in: pieceIdsToRemove } },
					data: {
						batchId: null,
						status: PieceStatus.PENDING
					}
				});
			}

			// Update piece statuses based on batch status
			if (status === BatchStatus.FIRING) {
				await tx.artPiece.updateMany({
					where: { batchId: params.id },
					data: { status: PieceStatus.FIRING }
				});
			} else if (status === BatchStatus.COMPLETED) {
				await tx.artPiece.updateMany({
					where: { batchId: params.id },
					data: { status: PieceStatus.COMPLETED }
				});

				// Send pickup ready notifications
				if (addNotification) {
					const pieces = await tx.artPiece.findMany({
						where: { batchId: params.id }
					});

					for (const piece of pieces) {
						await tx.notification.create({
							data: {
								type: NotificationType.PICKUP_READY,
								recipient: piece.studentName,
								message: `您的作品《${piece.title}》已烧制完成，可以取件了！`,
								sentAt: new Date(),
								batchId: params.id,
								artPieceId: piece.id
							}
						});
					}
				}
			}

			return batch;
		});

		const result = await prisma.batch.findUnique({
			where: { id: updatedBatch.id },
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
			}
		});

		return json(result);
	} catch (error) {
		console.error('Error updating batch:', error);
		return json({ error: 'Failed to update batch' }, { status: 500 });
	}
};

export const DELETE: RequestHandler = async ({ params }) => {
	try {
		const existingBatch = await prisma.batch.findUnique({
			where: { id: params.id },
			include: { pieces: true }
		});

		if (!existingBatch) {
			return json({ error: 'Batch not found' }, { status: 404 });
		}

		await prisma.$transaction(async (tx) => {
			// Remove pieces from batch
			await tx.artPiece.updateMany({
				where: { batchId: params.id },
				data: {
					batchId: null,
					status: PieceStatus.PENDING
				}
			});

			// Delete notifications
			await tx.notification.deleteMany({
				where: { batchId: params.id }
			});

			// Delete batch
			await tx.batch.delete({
				where: { id: params.id }
			});
		});

		return json({ success: true, message: 'Batch deleted' });
	} catch (error) {
		console.error('Error deleting batch:', error);
		return json({ error: 'Failed to delete batch' }, { status: 500 });
	}
};
