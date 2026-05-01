import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const skuIds = searchParams.getAll('skuId');
    const riskLevel = searchParams.get('riskLevel');
    const isActioned = searchParams.get('isActioned');

    const where: any = {};
    
    if (skuIds.length > 0) {
      where.skuId = { in: skuIds };
    }

    if (riskLevel) {
      where.riskLevel = riskLevel;
    }

    if (isActioned !== null) {
      where.isActioned = isActioned === 'true';
    }

    const recommendations = await prisma.restockRecommendation.findMany({
      where,
      include: {
        sku: true,
      },
      orderBy: [
        {
          riskLevel: 'desc',
        },
        {
          daysOfStock: 'asc',
        },
      ],
    });

    return NextResponse.json({
      success: true,
      data: recommendations,
    });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch recommendations',
      },
      { status: 500 }
    );
  }
}
