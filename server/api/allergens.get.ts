import prisma from '~/server/utils/prisma';

export default defineEventHandler(async () => {
  try {
    const allergens = await prisma.allergen.findMany({
      orderBy: { name: 'asc' },
    });
    return {
      success: true,
      data: allergens,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch allergens',
    });
  }
});
