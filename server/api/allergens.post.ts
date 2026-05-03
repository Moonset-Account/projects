import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  try {
    const allergen = await prisma.allergen.create({
      data: {
        name: body.name,
        nameEn: body.nameEn || body.name,
        icon: body.icon,
        description: body.description,
      },
    });
    return {
      success: true,
      data: allergen,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create allergen',
    });
  }
});
