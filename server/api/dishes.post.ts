import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  try {
    const dish = await prisma.dish.create({
      data: {
        name: body.name,
        nameEn: body.nameEn || body.name,
        category: body.category,
        description: body.description,
        price: body.price,
        imageUrl: body.imageUrl,
        isActive: body.isActive ?? true,
        prepTimeMins: body.prepTimeMins,
        cookTimeMins: body.cookTimeMins,
        servingSize: body.servingSize || 1,
      },
    });

    if (body.ingredients && body.ingredients.length > 0) {
      for (const ing of body.ingredients) {
        await prisma.dishIngredient.create({
          data: {
            dishId: dish.id,
            ingredientId: ing.ingredientId,
            quantity: ing.quantity,
            notes: ing.notes,
            isOptional: ing.isOptional || false,
          },
        });
      }
    }

    const created = await prisma.dish.findUnique({
      where: { id: dish.id },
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
      data: created,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create dish',
    });
  }
});
