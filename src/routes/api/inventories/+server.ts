import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const slotId = url.searchParams.get('slotId');
    const inventories = await prisma.inventory.findMany({
      where: slotId ? { slotId } : {},
      include: {
        slot: true,
        product: true
      },
      orderBy: { updatedAt: 'desc' }
    });
    return json(inventories);
  } catch (error) {
    return json({ error: '获取库存列表失败' }, { status: 500 });
  }
};
