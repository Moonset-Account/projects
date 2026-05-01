import { PrismaClient } from '$app/environment';

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
	prisma = new PrismaClient();
} else {
	if (!globalThis.prisma) {
		globalThis.prisma = new PrismaClient();
	}
	prisma = globalThis.prisma;
}

export default prisma;

declare global {
	var prisma: PrismaClient | undefined;
}
