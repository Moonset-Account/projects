import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';

export const GET: RequestHandler = async () => {
	try {
		const kilns = await prisma.kiln.findMany({
			include: {
				batches: {
					include: {
						pieces: true
					}
				}
			},
			orderBy: {
				name: 'asc'
			}
		});

		return json(kilns);
	} catch (error) {
		console.error('Error fetching kilns:', error);
		return json({ error: 'Failed to fetch kilns' }, { status: 500 });
	}
};
