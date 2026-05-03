import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少用户ID',
        },
        { status: 400 }
      );
    }

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    console.error('获取地址失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取地址失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      isDefault,
      building,
      unit,
      roomNumber,
      contactName,
      contactPhone,
    } = body;

    if (!userId || !building || !roomNumber || !contactName || !contactPhone) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少必要参数',
        },
        { status: 400 }
      );
    }

    const address = await prisma.$transaction(async (tx) => {
      if (isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId,
          isDefault: isDefault || false,
          building,
          unit: unit || '',
          roomNumber,
          contactName,
          contactPhone,
        },
      });
    });

    return NextResponse.json({
      success: true,
      data: address,
      message: '地址添加成功',
    });
  } catch (error) {
    console.error('添加地址失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '添加地址失败',
      },
      { status: 500 }
    );
  }
}
