import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const slot = await prisma.slot.findUnique({
      where: { id: params.id },
      include: {
        zone: true,
        inventories: {
          include: {
            product: true
          }
        }
      }
    });
    if (!slot) {
      return json({ error: '货位不存在' }, { status: 404 });
    }
    return json(slot);
  } catch (error) {
    return json({ error: '获取货位详情失败' }, { status: 500 });
  }
};

export const PUT: RequestHandler = async ({ params, request }) => {
  try {
    const data = await request.json();
    const slot = await prisma.slot.update({
      where: { id: params.id },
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
    return json({ error: '更新货位失败' }, { status: 500 });
  }
};
