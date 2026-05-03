import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    let where: any = {};

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      where.date = {
        gte: startDate,
        lt: endDate,
      };
    }

    const timeSlots = await prisma.timeSlot.findMany({
      where,
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' },
      ],
      include: {
        _count: {
          select: { orders: true },
        },
      },
    });

    const slotsWithAvailability = timeSlots.map((slot) => ({
      ...slot,
      available: slot.maxOrders - slot.currentOrders,
      isFull: slot.currentOrders >= slot.maxOrders,
    }));

    return NextResponse.json({
      success: true,
      data: slotsWithAvailability,
    });
  } catch (error) {
    console.error('获取时间段失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取时间段失败',
      },
      { status: 500 }
    );
  }
}
