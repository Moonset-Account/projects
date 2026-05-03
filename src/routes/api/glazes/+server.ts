import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';

export const GET: RequestHandler = async () => {
	try {
		const glazes = await prisma.glaze.findMany({
			orderBy: {
				name: 'asc'
			}
		});

		return json(glazes);
	} catch (error) {
		console.error('Error fetching glazes:', error);
		return json({ error: 'Failed to fetch glazes' }, { status: 500 });
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { name, color, temperature, description } = body;

		if (!name || !temperature) {
			return json({ error: 'Name and temperature are required' }, { status: 400 });
		}

		const glaze = await prisma.glaze.create({
			data: {
				name,
				color: color || '#888888',
				temperature: parseFloat(temperature),
				description
			}
		});

		return json(glaze, { status: 201 });
	} catch (error) {
		console.error('Error creating glaze:', error);
		return json({ error: 'Failed to create glaze' }, { status: 500 });
	}
};
