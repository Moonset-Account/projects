import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const dateStr = query.date as string;

  let targetDate = new Date();
  if (dateStr) {
    targetDate = new Date(dateStr);
  }
  targetDate.setHours(0, 0, 0, 0);

  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);

  try {
    const items = await prisma.purchaseItem.findMany({
      where: {
        date: {
          gte: targetDate,
          lt: nextDay,
        },
      },
      include: {
        ingredient: {
          include: {
            allergens: { include: { allergen: true } },
          },
        },
      },
      orderBy: [
        { isPurchased: 'asc' },
        { purchaseQty: 'desc' },
      ],
    });

    return {
      success: true,
      data: items,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch purchase items',
    });
  }
});
