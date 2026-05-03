import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid allergen ID',
    });
  }

  try {
    const allergen = await prisma.allergen.update({
      where: { id },
      data: {
        name: body.name,
        nameEn: body.nameEn,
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
      statusMessage: 'Failed to update allergen',
    });
  }
});
