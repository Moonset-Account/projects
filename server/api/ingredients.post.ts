import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  try {
    const ingredient = await prisma.ingredient.create({
      data: {
        name: body.name,
        nameEn: body.nameEn || body.name,
        category: body.category,
        unit: body.unit,
        unitPrice: body.unitPrice,
        currentStock: body.currentStock || 0,
        minStockThreshold: body.minStockThreshold || 0,
      },
      include: {
        allergens: {
          include: { allergen: true },
        },
      },
    });

    if (body.allergenIds && body.allergenIds.length > 0) {
      for (const allergenId of body.allergenIds) {
        await prisma.ingredientAllergen.create({
          data: {
            ingredientId: ingredient.id,
            allergenId,
          },
        });
      }
    }

    const updated = await prisma.ingredient.findUnique({
      where: { id: ingredient.id },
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
      statusMessage: 'Failed to create ingredient',
    });
  }
});
