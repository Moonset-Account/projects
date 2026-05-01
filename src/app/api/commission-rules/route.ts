import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const rules = await prisma.commissionRule.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        minProfitMargin: 'asc',
      },
    });
    return NextResponse.json(rules);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch commission rules' },
      { status: 500 }
    );
  }
}
