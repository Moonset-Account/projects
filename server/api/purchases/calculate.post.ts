import prisma from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const dateStr = body.date as string;

  let targetDate = new Date();
  if (dateStr) {
    targetDate = new Date(dateStr);
  }
  targetDate.setHours(0, 0, 0, 0);

  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);

  try {
    const forecasts = await prisma.dailyForecast.findMany({
      where: {
        date: {
          gte: targetDate,
          lt: nextDay,
        },
      },
      include: {
        dish: {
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
        },
      },
    });

    const ingredientRequirements = new Map<string, {
      ingredient: any;
      requiredQty: number;
      currentStock: number;
      minStock: number;
    }>();

    for (const fc of forecasts) {
      const qty = fc.forecastQty;
      for (const di of fc.dish.ingredients) {
        const ingId = di.ingredientId;
        const current = ingredientRequirements.get(ingId);
        const reqQty = di.quantity * qty;

        if (current) {
          current.requiredQty += reqQty;
        } else {
          ingredientRequirements.set(ingId, {
            ingredient: di.ingredient,
            requiredQty: reqQty,
            currentStock: di.ingredient.currentStock,
            minStock: di.ingredient.minStockThreshold,
          });
        }
      }
    }

    const purchaseItems = Array.from(ingredientRequirements.values()).map((item) => {
      const deficit = item.requiredQty - item.currentStock;
      const purchaseQty = Math.max(0, deficit) + (deficit > 0 ? item.minStock * 0.2 : 0);
      const estimatedCost = purchaseQty * item.ingredient.unitPrice;

      return {
        ingredient: item.ingredient,
        ingredientId: item.ingredient.id,
        requiredQty: item.requiredQty,
        currentStock: item.currentStock,
        purchaseQty: Math.ceil(purchaseQty * 1000) / 1000,
        estimatedCost: Math.round(estimatedCost * 100) / 100,
        deficit: item.requiredQty - item.currentStock,
        isOutOfStock: item.currentStock <= 0,
        isLowStock: item.currentStock <= item.minStock,
        stockRatio: item.currentStock / item.minStock,
      };
    });

    const sortedItems = purchaseItems.sort((a, b) => {
      if (a.isOutOfStock !== b.isOutOfStock) return a.isOutOfStock ? -1 : 1;
      if (a.isLowStock !== b.isLowStock) return a.isLowStock ? -1 : 1;
      return (b.deficit || 0) - (a.deficit || 0);
    });

    const summary = {
      totalItems: sortedItems.length,
      outOfStockItems: sortedItems.filter((i) => i.isOutOfStock).length,
      lowStockItems: sortedItems.filter((i) => i.isLowStock).length,
      estimatedTotalCost: sortedItems.reduce((sum, i) => sum + i.estimatedCost, 0),
      totalRequiredQty: sortedItems.reduce((sum, i) => sum + i.requiredQty, 0),
    };

    return {
      success: true,
      data: {
        items: sortedItems,
        summary,
      },
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to calculate purchase list',
    });
  }
});
