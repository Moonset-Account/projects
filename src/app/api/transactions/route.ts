import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TransactionType } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') as TransactionType | null;
    const limit = Number(searchParams.get('limit')) || 50;
    const offset = Number(searchParams.get('offset')) || 0;

    const transactions = await prisma.transaction.findMany({
      where: {
        ...(userId && { userId }),
        ...(type && { type }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        booking: {
          include: {
            seat: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });

    const total = await prisma.transaction.count({
      where: {
        ...(userId && { userId }),
        ...(type && { type }),
      },
    });

    return NextResponse.json({
      success: true,
      data: transactions,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取交易记录失败',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, type, amount, description, operatorId } = body;

    if (!userId || type === undefined || amount === undefined) {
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

    if (type === TransactionType.PAYMENT && user.balance.toNumber() < amount) {
      return NextResponse.json(
        {
          success: false,
          error: '余额不足',
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const balanceBefore = user.balance.toNumber();
      let balanceAfter: number;

      if (type === TransactionType.DEPOSIT || type === TransactionType.REFUND || type === TransactionType.PROMOTION) {
        balanceAfter = balanceBefore + amount;
      } else {
        balanceAfter = balanceBefore - amount;
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          balance: balanceAfter,
        },
      });

      const transaction = await tx.transaction.create({
        data: {
          userId,
          type,
          amount,
          balanceBefore,
          balanceAfter,
          description: description || null,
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
      });

      return transaction;
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return NextResponse.json(
      {
        success: false,
        error: '创建交易记录失败',
      },
      { status: 500 }
    );
  }
}
