import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { subDays, startOfDay } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const today = startOfDay(new Date());
    const last30Days = subDays(today, 30);

    const [
      totalSkus,
      activeSkus,
      warehouses,
      totalInventory,
      inTransitShipments,
      salesLast30Days,
      recommendations,
    ] = await Promise.all([
      prisma.sKU.count(),
      prisma.sKU.count({ where: { isActive: true } }),
      prisma.warehouse.count({ where: { isActive: true } }),
      prisma.sKUInventory.aggregate({
        _sum: {
          availableQty: true,
          reservedQty: true,
          inboundQty: true,
        },
      }),
      prisma.shipment.count({
        where: {
          status: { notIn: ['DELIVERED', 'CANCELLED'] },
        },
      }),
      prisma.salesData.aggregate({
        where: {
          date: { gte: last30Days },
        },
        _sum: {
          quantitySold: true,
          revenue: true,
        },
        _count: true,
      }),
      prisma.restockRecommendation.groupBy({
        by: ['riskLevel'],
        _count: true,
      }),
    ]);

    const riskLevelCounts = {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
      CRITICAL: 0,
    };

    for (const rec of recommendations) {
      const level = rec.riskLevel as keyof typeof riskLevelCounts;
      if (riskLevelCounts[level] !== undefined) {
        riskLevelCounts[level] = rec._count;
      }
    }

    const dashboardData = {
      overview: {
        totalSkus,
        activeSkus,
        warehouses,
        totalInventory: totalInventory._sum.availableQty || 0,
        reservedInventory: totalInventory._sum.reservedQty || 0,
        inboundInventory: totalInventory._sum.inboundQty || 0,
        inTransitShipments,
      },
      salesMetrics: {
        last30DaysUnits: salesLast30Days._sum.quantitySold || 0,
        last30DaysRevenue: salesLast30Days._sum.revenue || 0,
        avgDailyUnits: (salesLast30Days._sum.quantitySold || 0) / 30,
      },
      riskSummary: {
        ...riskLevelCounts,
        total: riskLevelCounts.LOW + riskLevelCounts.MEDIUM + riskLevelCounts.HIGH + riskLevelCounts.CRITICAL,
      },
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch dashboard data',
      },
      { status: 500 }
    );
  }
}
