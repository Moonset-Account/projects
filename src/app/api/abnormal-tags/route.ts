import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { TagStatus, AbnormalType } from '@/lib/constants';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as string | null;
    const type = searchParams.get('type') as string | null;
    const inventoryId = searchParams.get('inventoryId');

    const tags = await prisma.abnormalTag.findMany({
      where: {
        ...(status && { status }),
        ...(type && { type }),
        ...(inventoryId && { inventoryId }),
      },
      include: {
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
      orderBy: [
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: tags,
    });
  } catch (error) {
    console.error('获取异常标记失败:', error);
    return NextResponse.json(
      { success: false, message: '获取异常标记失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { inventoryId, type, description, reportedBy } = body;

    if (!inventoryId || !type) {
      return NextResponse.json(
        { success: false, message: '库存 ID 和异常类型为必填项' },
        { status: 400 }
      );
    }

    const tag = await prisma.abnormalTag.create({
      data: {
        inventoryId,
        type,
        description,
        reportedBy: reportedBy || '系统',
        status: TagStatus.OPEN,
      },
      include: {
        inventory: {
          include: {
            shelf: true,
            sku: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: tag,
    }, { status: 201 });
  } catch (error) {
    console.error('创建异常标记失败:', error);
    return NextResponse.json(
      { success: false, message: '创建异常标记失败' },
      { status: 500 }
    );
  }
}
