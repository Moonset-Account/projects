import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  try {
    const existing = await prisma.dailyForecast.findUnique({
      where: {
        dishId_date: {
          dishId: body.dishId,
          date: new Date(body.date),
        },
      },
    });

    if (existing) {
      const updated = await prisma.dailyForecast.update({
        where: { id: existing.id },
        data: {
          forecastQty: body.forecastQty,
          actualQty: body.actualQty,
          notes: body.notes,
        },
        include: { dish: true },
      });
      return {
        success: true,
        data: updated,
      };
    }

    const forecast = await prisma.dailyForecast.create({
      data: {
        dishId: body.dishId,
        date: new Date(body.date),
        forecastQty: body.forecastQty,
        actualQty: body.actualQty,
        notes: body.notes,
      },
      include: { dish: true },
    });

    return {
      success: true,
      data: forecast,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create/update forecast',
    });
  }
});
