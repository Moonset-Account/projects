import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { PowerStatus } from '@prisma/client';

interface Params {
  id: string;
}

export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const seatId = params.id;

    const seat = await prisma.seat.findUnique({
      where: { id: seatId },
      include: {
        section: true,
        bookings: {
          where: {
            status: {
              in: ['PENDING', 'ACTIVE'],
            },
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                phone: true,
              },
            },
          },
          orderBy: {
            startTime: 'desc',
          },
          take: 5,
        },
      },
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

    return NextResponse.json({
      success: true,
      data: seat,
    });
  } catch (error) {
    console.error('Error fetching seat:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取座位信息失败',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  try {
    const seatId = params.id;
    const body = await request.json();
    const { name, pricePerHour, isActive, hasSocket, notes, powerStatus } = body;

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

    const updatedSeat = await prisma.seat.update({
      where: { id: seatId },
      data: {
        ...(name !== undefined && { name }),
        ...(pricePerHour !== undefined && { pricePerHour }),
        ...(isActive !== undefined && { isActive }),
        ...(hasSocket !== undefined && { hasSocket }),
        ...(notes !== undefined && { notes }),
        ...(powerStatus !== undefined && { powerStatus }),
      },
      include: {
        section: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedSeat,
    });
  } catch (error) {
    console.error('Error updating seat:', error);
    return NextResponse.json(
      {
        success: false,
        error: '更新座位信息失败',
      },
      { status: 500 }
    );
  }
}
