import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid dish ID',
    });
  }

  try {
    const dish = await prisma.dish.findUnique({
      where: { id },
      include: {
        ingredients: {
          include: {
            ingredient: {
              include: {
                allergens: {
                  include: { allergen: true },
                },
                alternativeFor: {
                  include: {
                    alternative: {
                      include: {
                        allergens: {
                          include: { allergen: true },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!dish) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Dish not found',
      });
    }

    const costEstimate = dish.ingredients.reduce((total, di) => {
      return total + di.ingredient.unitPrice * di.quantity;
    }, 0);

    const allergens = new Set<string>();
    dish.ingredients.forEach((di) => {
      di.ingredient.allergens.forEach((ia) => {
        allergens.add(ia.allergen.id);
      });
    });

    return {
      success: true,
      data: {
        ...dish,
        costEstimate,
        allergens: Array.from(allergens),
      },
    };
  } catch (error: any) {
    if (error.statusCode === 404) {
      throw error;
    }
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch dish',
    });
  }
});
