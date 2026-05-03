import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { TagStatus } from '@/lib/constants';

interface Params {
  params: {
    id: string;
  };
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { status, description } = body;

    const tag = await prisma.abnormalTag.findUnique({
      where: { id: params.id },
    });

    if (!tag) {
      return NextResponse.json(
        { success: false, message: '异常标记不存在' },
        { status: 404 }
      );
    }

    const updatedTag = await prisma.abnormalTag.update({
      where: { id: params.id },
      data: {
        ...(status && { status }),
        ...(description && { description }),
        resolvedAt: status === TagStatus.RESOLVED || status === TagStatus.CLOSED ? new Date() : tag.resolvedAt,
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
      data: updatedTag,
    });
  } catch (error) {
    console.error('更新异常标记失败:', error);
    return NextResponse.json(
      { success: false, message: '更新异常标记失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const tag = await prisma.abnormalTag.findUnique({
      where: { id: params.id },
    });

    if (!tag) {
      return NextResponse.json(
        { success: false, message: '异常标记不存在' },
        { status: 404 }
      );
    }

    await prisma.abnormalTag.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      message: '异常标记已删除',
    });
  } catch (error) {
    console.error('删除异常标记失败:', error);
    return NextResponse.json(
      { success: false, message: '删除异常标记失败' },
      { status: 500 }
    );
  }
}
