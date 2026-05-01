import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { subDays, startOfDay } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const skuIds = searchParams.getAll('skuId');
    const days = parseInt(searchParams.get('days') || '30');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const today = startOfDay(new Date());
    const defaultStartDate = subDays(today, days);

    const where: any = {};
    
    if (skuIds.length > 0) {
      where.skuId = { in: skuIds };
    }

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    } else {
      where.date = {
        gte: defaultStartDate,
      };
    }

    const salesData = await prisma.salesData.findMany({
      where,
      include: {
        sku: true,
      },
      orderBy: {
        date: 'asc',
      },
    });

    return NextResponse.json({
      success: true,
      data: salesData,
      meta: {
        startDate: startDate || defaultStartDate.toISOString(),
        endDate: endDate || today.toISOString(),
        days,
        skuCount: skuIds.length || 'all',
      },
    });
  } catch (error) {
    console.error('Error fetching sales data:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch sales data',
      },
      { status: 500 }
    );
  }
}
