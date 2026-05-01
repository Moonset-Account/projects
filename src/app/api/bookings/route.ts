import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { BookingStatus, PowerStatus, TransactionType } from '@prisma/client';
import { addHours } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const seatId = searchParams.get('seatId');
    const status = searchParams.get('status') as BookingStatus | null;
    const date = searchParams.get('date');
    const includeUser = searchParams.get('includeUser') === 'true';
    const includeSeat = searchParams.get('includeSeat') === 'true';

    const bookings = await prisma.booking.findMany({
      where: {
        ...(userId && { userId }),
        ...(seatId && { seatId }),
        ...(status && { status }),
        ...(date && {
          startTime: {
            gte: new Date(date),
            lt: addHours(new Date(date), 24),
          },
        }),
      },
      include: {
        ...(includeUser && {
          user: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
            },
          },
        }),
        ...(includeSeat && {
          seat: {
            include: {
              section: true,
            },
          },
        }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取预订列表失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, seatId, startTime, endTime, totalHours, totalPrice, useBalance } = body;

    if (!userId || !seatId || !startTime || !endTime || totalHours === undefined || totalPrice === undefined) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少必要参数',
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: '用户不存在',
        },
        { status: 404 }
      );
    }

    if (useBalance && user.balance.toNumber() < totalPrice) {
      return NextResponse.json(
        {
          success: false,
          error: '余额不足',
        },
        { status: 400 }
      );
    }

    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        seatId,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.ACTIVE],
        },
        AND: [
          { startTime: { lt: new Date(endTime) } },
          { endTime: { gt: new Date(startTime) } },
        ],
      },
    });

    if (conflictingBooking) {
      return NextResponse.json(
        {
          success: false,
          error: '该座位在所选时间已被预订',
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          userId,
          seatId,
          status: BookingStatus.PENDING,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          totalHours,
          totalPrice,
          paidAmount: 0,
        },
        include: {
          user: true,
          seat: true,
        },
      });

      if (useBalance) {
        const newBalance = user.balance.toNumber() - totalPrice;

        await tx.user.update({
          where: { id: userId },
          data: {
            balance: newBalance,
          },
        });

        await tx.transaction.create({
          data: {
            userId,
            bookingId: booking.id,
            type: TransactionType.PAYMENT,
            amount: totalPrice,
            balanceBefore: user.balance.toNumber(),
            balanceAfter: newBalance,
            description: `预订座位 ${booking.seat.name}`,
          },
        });

        const updatedBooking = await tx.booking.update({
          where: { id: booking.id },
          data: {
            paidAmount: totalPrice,
          },
          include: {
            user: true,
            seat: true,
          },
        });

        return updatedBooking;
      }

      return booking;
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      {
        success: false,
        error: '创建预订失败',
      },
      { status: 500 }
    );
  }
}
