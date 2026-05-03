import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import { PieceStatus } from '@prisma/client';

export const GET: RequestHandler = async () => {
	try {
		const artPieces = await prisma.artPiece.findMany({
			include: {
				glaze: true,
				temperaturePoints: {
					orderBy: {
						timeMinutes: 'asc'
					}
				}
			},
			orderBy: {
				createdAt: 'desc'
			}
		});

		return json(artPieces);
	} catch (error) {
		console.error('Error fetching art pieces:', error);
		return json({ error: 'Failed to fetch art pieces' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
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
			temperaturePoints
		} = body;

		if (!title || !studentName || !targetTemp) {
			return json({ error: 'Missing required fields' }, { status: 400 });
		}

		const artPiece = await prisma.$transaction(async (tx) => {
			const piece = await tx.artPiece.create({
				data: {
					title,
					studentName,
					description,
					glazeId: glazeId || null,
					targetTemp,
					weight: weight ? parseFloat(weight) : null,
					width: width ? parseFloat(width) : null,
					height: height ? parseFloat(height) : null,
					depth: depth ? parseFloat(depth) : null,
					photos: photos || [],
					riskNotes,
					status: PieceStatus.PENDING
				}
			});

			if (temperaturePoints && temperaturePoints.length > 0) {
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

		const createdPiece = await prisma.artPiece.findUnique({
			where: { id: artPiece.id },
			include: {
				glaze: true,
				temperaturePoints: {
					orderBy: { timeMinutes: 'asc' }
				}
			}
		});

		return json(createdPiece, { status: 201 });
	} catch (error) {
		console.error('Error creating art piece:', error);
		return json({ error: 'Failed to create art piece' }, { status: 500 });
	}
};
