import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const where = includeInactive ? {} : { isActive: true };

    const templates = await prisma.certificateTemplate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: templates });
  } catch (error) {
    console.error('Failed to fetch templates:', error);
    return NextResponse.json(
      { success: false, error: '获取模板列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, layout, isActive = true } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: '模板名称为必填项' },
        { status: 400 }
      );
    }

    const template = await prisma.certificateTemplate.create({
      data: {
        name,
        description: description || null,
        layout: layout || {},
        isActive,
      },
    });

    return NextResponse.json(
      { success: true, data: template, message: '模板创建成功' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create template:', error);
    return NextResponse.json(
      { success: false, error: '创建模板失败' },
      { status: 500 }
    );
  }
}
