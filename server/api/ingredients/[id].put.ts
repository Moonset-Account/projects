import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid ingredient ID',
    });
  }

  try {
    const ingredient = await prisma.ingredient.update({
      where: { id },
      data: {
        name: body.name,
        nameEn: body.nameEn,
        category: body.category,
        unit: body.unit,
        unitPrice: body.unitPrice,
        currentStock: body.currentStock,
        minStockThreshold: body.minStockThreshold,
      },
    });

    if (body.allergenIds !== undefined) {
      await prisma.ingredientAllergen.deleteMany({
        where: { ingredientId: id },
      });
      for (const allergenId of body.allergenIds) {
        await prisma.ingredientAllergen.create({
          data: {
            ingredientId: id,
            allergenId,
          },
        });
      }
    }

    const updated = await prisma.ingredient.findUnique({
      where: { id },
      include: {
        allergens: { include: { allergen: true } },
      },
    });

    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to update ingredient',
    });
  }
});
