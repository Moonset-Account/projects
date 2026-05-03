import prisma from '~/server/utils/prisma';

export default defineEventHandler(async () => {
  try {
    const dishes = await prisma.dish.findMany({
      include: {
        ingredients: {
          include: {
            ingredient: {
              include: {
                allergens: {
                  include: { allergen: true },
                },
              },
            },
          },
        },
      },
      orderBy: { category: 'asc' },
    });
    return {
      success: true,
      data: dishes,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch dishes',
    });
  }
});
