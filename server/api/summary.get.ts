import prisma from '~/server/utils/prisma';

export default defineEventHandler(async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextDay = new Date(today);
    nextDay.setDate(nextDay.getDate() + 1);

    const [
      dishCount,
      ingredientCount,
      allergenCount,
      activeDishes,
      lowStockIngredients,
      todayForecasts,
    ] = await Promise.all([
      prisma.dish.count(),
      prisma.ingredient.count(),
      prisma.allergen.count(),
      prisma.dish.count({ where: { isActive: true } }),
      prisma.ingredient.findMany({
        where: {
          currentStock: {
            lte: prisma.ingredient.fields.minStockThreshold,
          },
        },
        include: {
          allergens: { include: { allergen: true } },
        },
        orderBy: { currentStock: 'asc' },
      }),
      prisma.dailyForecast.findMany({
        where: {
          date: {
            gte: today,
            lt: nextDay,
          },
        },
        include: { dish: true },
      }),
    ]);

    const totalForecastQty = todayForecasts.reduce((sum, f) => sum + f.forecastQty, 0);

    const summary = {
      dishes: {
        total: dishCount,
        active: activeDishes,
        inactive: dishCount - activeDishes,
      },
      ingredients: {
        total: ingredientCount,
        lowStock: lowStockIngredients.length,
        lowStockItems: lowStockIngredients,
      },
      allergens: {
        total: allergenCount,
      },
      todayForecast: {
        items: todayForecasts.length,
        totalQty: totalForecastQty,
        forecasts: todayForecasts,
      },
    };

    return {
      success: true,
      data: summary,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch summary',
    });
  }
});
