import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid dish ID',
    });
  }

  try {
    const dish = await prisma.dish.update({
      where: { id },
      data: {
        name: body.name,
        nameEn: body.nameEn,
        category: body.category,
        description: body.description,
        price: body.price,
        imageUrl: body.imageUrl,
        isActive: body.isActive,
        prepTimeMins: body.prepTimeMins,
        cookTimeMins: body.cookTimeMins,
        servingSize: body.servingSize,
      },
    });

    if (body.ingredients !== undefined) {
      await prisma.dishIngredient.deleteMany({
        where: { dishId: id },
      });
      for (const ing of body.ingredients) {
        await prisma.dishIngredient.create({
          data: {
            dishId: id,
            ingredientId: ing.ingredientId,
            quantity: ing.quantity,
            notes: ing.notes,
            isOptional: ing.isOptional || false,
          },
        });
      }
    }

    const updated = await prisma.dish.findUnique({
      where: { id },
      include: {
        ingredients: {
          include: {
            ingredient: {
              include: {
                allergens: { include: { allergen: true } },
              },
            },
          },
        },
      },
    });

    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to update dish',
    });
  }
});
