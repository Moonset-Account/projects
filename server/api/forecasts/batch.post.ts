import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { forecasts, date } = body;

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  try {
    for (const fc of forecasts) {
      const existing = await prisma.dailyForecast.findUnique({
        where: {
          dishId_date: {
            dishId: fc.dishId,
            date: targetDate,
          },
        },
      });

      if (existing) {
        await prisma.dailyForecast.update({
          where: { id: existing.id },
          data: {
            forecastQty: fc.forecastQty,
            actualQty: fc.actualQty,
            notes: fc.notes,
          },
        });
      } else {
        await prisma.dailyForecast.create({
          data: {
            dishId: fc.dishId,
            date: targetDate,
            forecastQty: fc.forecastQty,
            actualQty: fc.actualQty,
            notes: fc.notes,
          },
        });
      }
    }

    return {
      success: true,
      message: 'Batch forecasts updated successfully',
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to batch update forecasts',
    });
  }
});
