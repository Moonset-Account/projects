import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { BookingStatus, TransactionType, UserRole } from '@prisma/client';
import { startOfDay, endOfDay, startOfMonth, endOfMonth, subDays, format } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get('date');
    const type = searchParams.get('type') || 'daily';

    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    if (date) {
      startDate = startOfDay(new Date(date));
      endDate = endOfDay(new Date(date));
    } else {
      startDate = startOfDay(now);
      endDate = endOfDay(now);
    }

    if (type === 'monthly') {
      startDate = startOfMonth(now);
      endDate = endOfMonth(now);
    }

    const [
      totalBookings,
      completedBookings,
      noShows,
      powerCutRecords,
      newUsers,
      transactions,
    ] = await Promise.all([
      prisma.booking.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.booking.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
          status: BookingStatus.COMPLETED,
        },
      }),
      prisma.booking.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
          status: BookingStatus.NO_SHOW,
        },
      }),
      prisma.powerCutRecord.count({
        where: {
          cutAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
          role: UserRole.USER,
        },
      }),
      prisma.transaction.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
    ]);

    const totalRevenue = transactions
      .filter(t => t.type === TransactionType.PAYMENT)
      .reduce((sum, t) => sum + t.amount.toNumber(), 0);

    const totalDeposits = transactions
      .filter(t => t.type === TransactionType.DEPOSIT)
      .reduce((sum, t) => sum + t.amount.toNumber(), 0);

    const stats = {
      date: format(startDate, 'yyyy-MM-dd'),
      totalRevenue,
      totalBookings,
      completedBookings,
      noShows,
      powerCuts: powerCutRecords,
      newUsers,
      totalDeposits,
    };

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取统计数据失败',
      },
      { status: 500 }
    );
  }
}
