import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { items, date } = body;

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  try {
    for (const item of items) {
      await prisma.purchaseItem.create({
        data: {
          ingredientId: item.ingredientId,
          date: targetDate,
          requiredQty: item.requiredQty,
          currentStock: item.currentStock,
          purchaseQty: item.purchaseQty,
          estimatedCost: item.estimatedCost,
          supplierName: item.supplierName,
          deliveryTime: item.deliveryTime,
          notes: item.notes,
        },
      });
    }

    return {
      success: true,
      message: 'Purchase items confirmed successfully',
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to confirm purchase items',
    });
  }
});
