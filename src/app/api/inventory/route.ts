import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const materials = await prisma.flowerMaterial.findMany({
      include: {
        supplier: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(materials);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}
