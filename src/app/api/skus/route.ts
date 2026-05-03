import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    const skus = await prisma.sKU.findMany({
      where: {
        ...(search && {
          OR: [
            { skuCode: { contains: search } },
            { name: { contains: search } },
          ],
        }),
        ...(category && { category }),
      },
      include: {
        inventories: {
          include: {
            shelf: true,
          },
        },
      },
      orderBy: [
        { skuCode: 'asc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: skus,
    });
  } catch (error) {
    console.error('获取 SKU 失败:', error);
    return NextResponse.json(
      { success: false, message: '获取 SKU 数据失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { skuCode, name, category, unit, description } = body;

    if (!skuCode || !name) {
      return NextResponse.json(
        { success: false, message: 'SKU 编码和名称为必填项' },
        { status: 400 }
      );
    }

    const existingSku = await prisma.sKU.findUnique({
      where: { skuCode },
    });

    if (existingSku) {
      return NextResponse.json(
        { success: false, message: 'SKU 编码已存在' },
        { status: 400 }
      );
    }

    const sku = await prisma.sKU.create({
      data: {
        skuCode,
        name,
        category: category || '未分类',
        unit: unit || '个',
        description,
      },
    });

    return NextResponse.json({
      success: true,
      data: sku,
    }, { status: 201 });
  } catch (error) {
    console.error('创建 SKU 失败:', error);
    return NextResponse.json(
      { success: false, message: '创建 SKU 失败' },
      { status: 500 }
    );
  }
}
