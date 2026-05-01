import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const isActive = searchParams.get('isActive');
    const type = searchParams.get('type');

    const where: any = {};
    
    if (isActive !== null) {
      where.isActive = isActive === 'true';
    }
    
    if (type) {
      where.type = type;
    }

    const warehouses = await prisma.warehouse.findMany({
      where,
      orderBy: {
        code: 'asc',
      },
    });

    return NextResponse.json({
      success: true,
      data: warehouses,
    });
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch warehouses',
      },
      { status: 500 }
    );
  }
}
