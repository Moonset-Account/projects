import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const zoneId = url.searchParams.get('zoneId');
    const slots = await prisma.slot.findMany({
      where: zoneId ? { zoneId } : {},
      include: {
        zone: true,
        inventories: {
          include: {
            product: true
          }
        }
      },
      orderBy: [
        { row: 'asc' },
        { col: 'asc' }
      ]
    });
    return json(slots);
  } catch (error) {
    return json({ error: '获取货位列表失败' }, { status: 500 });
  }
};

export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = await request.json();
    const slot = await prisma.slot.create({
      data: {
        code: data.code,
        name: data.name,
        row: parseInt(data.row),
        col: parseInt(data.col),
        capacity: parseInt(data.capacity) || 10,
        zoneId: data.zoneId
      },
      include: {
        zone: true,
        inventories: {
          include: {
            product: true
          }
        }
      }
    });
    return json(slot);
  } catch (error) {
    return json({ error: '创建货位失败' }, { status: 500 });
  }
};
