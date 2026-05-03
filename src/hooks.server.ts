import { PrismaClient } from '@prisma/client';
import type { Handle } from '@sveltejs/kit';

const prisma = new PrismaClient();

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.prisma = prisma;
	const response = await resolve(event);
	return response;
};
