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
    await prisma.dish.delete({
      where: { id },
    });
    return {
      success: true,
      message: 'Dish deleted successfully',
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to delete dish',
    });
  }
});
