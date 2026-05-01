import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const isActive = searchParams.get('isActive');
    const category = searchParams.get('category');

    const where: any = {};
    
    if (isActive !== null) {
      where.isActive = isActive === 'true';
    }
    
    if (category) {
      where.category = category;
    }

    const skus = await prisma.sKU.findMany({
      where,
      include: {
        inventories: {
          include: {
            warehouse: true,
          },
        },
      },
      orderBy: {
        skuCode: 'asc',
      },
    });

    return NextResponse.json({
      success: true,
      data: skus,
    });
  } catch (error) {
    console.error('Error fetching SKUs:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch SKUs',
      },
      { status: 500 }
    );
  }
}
