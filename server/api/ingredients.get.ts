import prisma from '~/server/utils/prisma';

export default defineEventHandler(async () => {
  try {
    const ingredients = await prisma.ingredient.findMany({
      include: {
        allergens: {
          include: {
            allergen: true,
          },
        },
        alternativeFor: {
          include: {
            alternative: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
    return {
      success: true,
      data: ingredients,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch ingredients',
    });
  }
});
