import type { PrismaClient } from '@prisma/client';

declare global {
	namespace App {
		interface Locals {
			prisma: PrismaClient;
		}
	}
}

export {};
