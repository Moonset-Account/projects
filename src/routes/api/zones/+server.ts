import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
  try {
    const zones = await prisma.zone.findMany({
      orderBy: { code: 'asc' }
    });
    return json(zones);
  } catch (error) {
    return json({ error: '获取区域列表失败' }, { status: 500 });
  }
};
