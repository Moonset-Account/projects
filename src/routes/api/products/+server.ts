import { json } from '@sveltejs/kit';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const barcode = url.searchParams.get('barcode');
    if (barcode) {
      const product = await prisma.product.findUnique({
        where: { barcode }
      });
      return json(product);
    }
    const products = await prisma.product.findMany({
      orderBy: { name: 'asc' }
    });
    return json(products);
  } catch (error) {
    return json({ error: '获取产品列表失败' }, { status: 500 });
  }
};
