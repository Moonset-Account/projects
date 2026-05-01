import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const skuIds = searchParams.getAll('skuId');
    const status = searchParams.get('status');
    const includeCompleted = searchParams.get('includeCompleted') === 'true';

    const where: any = {};
    
    if (skuIds.length > 0) {
      where.skuId = { in: skuIds };
    }

    if (status) {
      where.status = status;
    } else if (!includeCompleted) {
      where.status = { notIn: ['DELIVERED', 'CANCELLED'] };
    }

    const shipments = await prisma.shipment.findMany({
      where,
      include: {
        sku: true,
        nodes: {
          orderBy: {
            timestamp: 'asc',
          },
        },
      },
      orderBy: [
        {
          status: 'asc',
        },
        {
          estimatedArrival: 'asc',
        },
      ],
    });

    return NextResponse.json({
      success: true,
      data: shipments,
    });
  } catch (error) {
    console.error('Error fetching shipments:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch shipments',
      },
      { status: 500 }
    );
  }
}
