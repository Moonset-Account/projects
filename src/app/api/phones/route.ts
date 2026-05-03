import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const phones = await prisma.phone.findMany({
      include: {
        inspection: {
          include: {
            tests: true,
          },
        },
        repairs: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const formattedPhones = phones.map(phone => ({
      ...phone,
      inspection: phone.inspection ? {
        ...phone.inspection,
        photos: phone.inspection.photos ? JSON.parse(phone.inspection.photos) : [],
      } : null,
    }));

    return NextResponse.json(formattedPhones);
  } catch (error) {
    console.error('Error fetching phones:', error);
    return NextResponse.json(
      { error: 'Failed to fetch phones' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      imei,
      brand,
      model,
      storage,
      color,
      purchasePrice,
      status = 'PENDING',
    } = body;

    if (!imei || !brand || !model || !purchasePrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const existingPhone = await prisma.phone.findUnique({
      where: { imei },
    });

    if (existingPhone) {
      return NextResponse.json(
        { error: 'IMEI already exists' },
        { status: 400 }
      );
    }

    const phone = await prisma.phone.create({
      data: {
        imei,
        brand,
        model,
        storage: storage || '',
        color: color || '',
        purchasePrice: parseFloat(purchasePrice),
        status,
      },
    });

    return NextResponse.json(phone, { status: 201 });
  } catch (error) {
    console.error('Error creating phone:', error);
    return NextResponse.json(
      { error: 'Failed to create phone' },
      { status: 500 }
    );
  }
}
