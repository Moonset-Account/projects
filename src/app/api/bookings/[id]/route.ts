import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { BookingStatus, PowerStatus, TransactionType } from '@prisma/client';

interface Params {
  id: string;
}

export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const bookingId = params.id;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        seat: {
          include: {
            section: true,
          },
        },
        transactions: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          error: '预订不存在',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取预订信息失败',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  try {
    const bookingId = params.id;
    const body = await request.json();
    const { action, extendHours, powerCutReason } = body;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        seat: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          error: '预订不存在',
        },
        { status: 404 }
      );
    }

    switch (action) {
      case 'checkIn': {
        if (booking.status !== BookingStatus.PENDING) {
          return NextResponse.json(
            {
              success: false,
              error: '只有待签到的预订可以签到',
            },
            { status: 400 }
          );
        }

        const updatedBooking = await prisma.$transaction(async (tx) => {
          const result = await tx.booking.update({
            where: { id: bookingId },
            data: {
              status: BookingStatus.ACTIVE,
              checkInTime: new Date(),
            },
            include: {
              seat: true,
            },
          });

          await tx.seat.update({
            where: { id: booking.seatId },
            data: {
              powerStatus: PowerStatus.ON,
            },
          });

          await tx.powerLog.create({
            data: {
              seatId: booking.seatId,
              userId: booking.userId,
              bookingId: booking.id,
              status: PowerStatus.ON,
              reason: '用户签到，电源自动开启',
            },
          });

          return result;
        });

        return NextResponse.json({
          success: true,
          data: updatedBooking,
        });
      }

      case 'checkOut': {
        if (booking.status !== BookingStatus.ACTIVE) {
          return NextResponse.json(
            {
              success: false,
              error: '只有进行中的预订可以签退',
            },
            { status: 400 }
          );
        }

        const updatedBooking = await prisma.$transaction(async (tx) => {
          const result = await tx.booking.update({
            where: { id: bookingId },
            data: {
              status: BookingStatus.COMPLETED,
              checkOutTime: new Date(),
            },
          });

          await tx.seat.update({
            where: { id: booking.seatId },
            data: {
              powerStatus: PowerStatus.OFF,
            },
          });

          await tx.powerLog.create({
            data: {
              seatId: booking.seatId,
              userId: booking.userId,
              bookingId: booking.id,
              status: PowerStatus.OFF,
              reason: '用户签退，电源自动关闭',
            },
          });

          return result;
        });

        return NextResponse.json({
          success: true,
          data: updatedBooking,
        });
      }

      case 'cancel': {
        if (booking.status === BookingStatus.COMPLETED || booking.status === BookingStatus.CANCELLED) {
          return NextResponse.json(
            {
              success: false,
              error: '该预订无法取消',
            },
            { status: 400 }
          );
        }

        const updatedBooking = await prisma.$transaction(async (tx) => {
          const result = await tx.booking.update({
            where: { id: bookingId },
            data: {
              status: BookingStatus.CANCELLED,
            },
          });

          if (booking.paidAmount.toNumber() > 0) {
            const refundAmount = booking.paidAmount.toNumber() * 0.8;
            const newBalance = booking.user.balance.toNumber() + refundAmount;

            await tx.user.update({
              where: { id: booking.userId },
              data: {
                balance: newBalance,
              },
            });

            await tx.transaction.create({
              data: {
                userId: booking.userId,
                bookingId: booking.id,
                type: TransactionType.REFUND,
                amount: refundAmount,
                balanceBefore: booking.user.balance.toNumber(),
                balanceAfter: newBalance,
                description: '预订取消退款（80%）',
              },
            });
          }

          return result;
        });

        return NextResponse.json({
          success: true,
          data: updatedBooking,
        });
      }

      case 'extend': {
        if (booking.status !== BookingStatus.ACTIVE) {
          return NextResponse.json(
            {
              success: false,
              error: '只有进行中的预订可以续费',
            },
            { status: 400 }
          );
        }

        if (!extendHours || extendHours <= 0) {
          return NextResponse.json(
            {
              success: false,
              error: '请输入有效的续时时长',
            },
            { status: 400 }
          );
        }

        const extendPrice = booking.seat.pricePerHour.toNumber() * extendHours;

        if (booking.user.balance.toNumber() < extendPrice) {
          return NextResponse.json(
            {
              success: false,
              error: '余额不足',
            },
            { status: 400 }
          );
        }

        const updatedBooking = await prisma.$transaction(async (tx) => {
          const newEndTime = new Date(booking.endTime);
          newEndTime.setHours(newEndTime.getHours() + extendHours);

          const result = await tx.booking.update({
            where: { id: bookingId },
            data: {
              endTime: newEndTime,
              totalHours: booking.totalHours.toNumber() + extendHours,
              totalPrice: booking.totalPrice.toNumber() + extendPrice,
              paidAmount: booking.paidAmount.toNumber() + extendPrice,
            },
          });

          const newBalance = booking.user.balance.toNumber() - extendPrice;
          await tx.user.update({
            where: { id: booking.userId },
            data: {
              balance: newBalance,
            },
          });

          await tx.transaction.create({
            data: {
              userId: booking.userId,
              bookingId: booking.id,
              type: TransactionType.PAYMENT,
              amount: extendPrice,
              balanceBefore: booking.user.balance.toNumber(),
              balanceAfter: newBalance,
              description: `预订续费 ${extendHours} 小时`,
            },
          });

          return result;
        });

        return NextResponse.json({
          success: true,
          data: updatedBooking,
        });
      }

      case 'markNoShow': {
        if (booking.status !== BookingStatus.PENDING) {
          return NextResponse.json(
            {
              success: false,
              error: '只有待签到的预订可以标记为爽约',
            },
            { status: 400 }
          );
        }

        const updatedBooking = await prisma.$transaction(async (tx) => {
          const result = await tx.booking.update({
            where: { id: bookingId },
            data: {
              status: BookingStatus.NO_SHOW,
              powerCutReason: powerCutReason || '用户预约后未到店，超时自动断电',
            },
          });

          await tx.powerCutRecord.create({
            data: {
              bookingId: booking.id,
              reason: powerCutReason || '用户预约后超过30分钟未到店，自动断电并标记为爽约',
            },
          });

          return result;
        });

        return NextResponse.json({
          success: true,
          data: updatedBooking,
        });
      }

      default:
        return NextResponse.json(
          {
            success: false,
            error: '无效的操作',
          },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json(
      {
        success: false,
        error: '更新预订失败',
      },
      { status: 500 }
    );
  }
}
