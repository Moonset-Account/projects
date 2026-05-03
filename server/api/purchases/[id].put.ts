import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid purchase item ID',
    });
  }

  try {
    const data: any = {
      purchaseQty: body.purchaseQty,
      supplierName: body.supplierName,
      deliveryTime: body.deliveryTime,
      notes: body.notes,
    };

    if (body.isPurchased !== undefined) {
      data.isPurchased = body.isPurchased;
      data.purchasedAt = body.isPurchased ? new Date() : null;
    }

    if (body.purchaseQty !== undefined && body.ingredient) {
      data.estimatedCost = body.purchaseQty * body.ingredient.unitPrice;
    }

    const item = await prisma.purchaseItem.update({
      where: { id },
      data,
      include: { ingredient: true },
    });

    return {
      success: true,
      data: item,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to update purchase item',
    });
  }
});
