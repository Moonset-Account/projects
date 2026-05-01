import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { PowerStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sectionId = searchParams.get('sectionId');
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const seats = await prisma.seat.findMany({
      where: {
        ...(sectionId && { sectionId }),
        ...(!includeInactive && { isActive: true }),
      },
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
        },
      },
      orderBy: [
        { sectionId: 'asc' },
        { rowNumber: 'asc' },
        { columnNumber: 'asc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: seats,
    });
  } catch (error) {
    console.error('Error fetching seats:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取座位列表失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, seatNumber, rowNumber, columnNumber, sectionId, pricePerHour, hasSocket, notes } = body;

    if (!name || !seatNumber || !sectionId || pricePerHour === undefined) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少必要参数',
        },
        { status: 400 }
      );
    }

    const seat = await prisma.seat.create({
      data: {
        name,
        seatNumber,
        rowNumber: rowNumber || 1,
        columnNumber: columnNumber || 1,
        sectionId,
        pricePerHour,
        powerStatus: PowerStatus.OFF,
        isActive: true,
        hasSocket: hasSocket !== false,
        notes: notes || null,
      },
      include: {
        section: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: seat,
    });
  } catch (error) {
    console.error('Error creating seat:', error);
    return NextResponse.json(
      {
        success: false,
        error: '创建座位失败',
      },
      { status: 500 }
    );
  }
}
