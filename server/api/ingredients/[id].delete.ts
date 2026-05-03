import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid ingredient ID',
    });
  }

  try {
    await prisma.ingredient.delete({
      where: { id },
    });
    return {
      success: true,
      message: 'Ingredient deleted successfully',
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to delete ingredient',
    });
  }
});
