import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { PowerStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const seatId = searchParams.get('seatId');
    const bookingId = searchParams.get('bookingId');
    const limit = Number(searchParams.get('limit')) || 50;

    const logs = await prisma.powerLog.findMany({
      where: {
        ...(seatId && { seatId }),
        ...(bookingId && { bookingId }),
      },
      include: {
        seat: {
          include: {
            section: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        booking: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return NextResponse.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error('Error fetching power logs:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取电源日志失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { seatId, userId, bookingId, status, reason } = body;

    if (!seatId || status === undefined) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少必要参数',
        },
        { status: 400 }
      );
    }

    const seat = await prisma.seat.findUnique({
      where: { id: seatId },
    });

    if (!seat) {
      return NextResponse.json(
        {
          success: false,
          error: '座位不存在',
        },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.seat.update({
        where: { id: seatId },
        data: {
          powerStatus: status,
        },
      });

      const log = await tx.powerLog.create({
        data: {
          seatId,
          userId: userId || null,
          bookingId: bookingId || null,
          status,
          reason: reason || null,
        },
        include: {
          seat: true,
          user: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      });

      return log;
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error toggling power:', error);
    return NextResponse.json(
      {
        success: false,
        error: '操作电源失败',
      },
      { status: 500 }
    );
  }
}
