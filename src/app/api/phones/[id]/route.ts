import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const phone = await prisma.phone.findUnique({
      where: { id: params.id },
      include: {
        inspection: {
          include: {
            tests: true,
          },
        },
        repairs: true,
      },
    });

    if (!phone) {
      return NextResponse.json(
        { error: 'Phone not found' },
        { status: 404 }
      );
    }

    const formattedPhone = {
      ...phone,
      inspection: phone.inspection ? {
        ...phone.inspection,
        photos: phone.inspection.photos ? JSON.parse(phone.inspection.photos) : [],
      } : null,
    };

    return NextResponse.json(formattedPhone);
  } catch (error) {
    console.error('Error fetching phone:', error);
    return NextResponse.json(
      { error: 'Failed to fetch phone' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const {
      imei,
      brand,
      model,
      storage,
      color,
      purchasePrice,
      salePrice,
      status,
      warrantyExpiry,
    } = body;

    const existingPhone = await prisma.phone.findUnique({
      where: { id: params.id },
    });

    if (!existingPhone) {
      return NextResponse.json(
        { error: 'Phone not found' },
        { status: 404 }
      );
    }

    if (imei && imei !== existingPhone.imei) {
      const phoneWithImei = await prisma.phone.findUnique({
        where: { imei },
      });
      if (phoneWithImei && phoneWithImei.id !== params.id) {
        return NextResponse.json(
          { error: 'IMEI already exists' },
          { status: 400 }
        );
      }
    }

    const updatedPhone = await prisma.phone.update({
      where: { id: params.id },
      data: {
        imei: imei || existingPhone.imei,
        brand: brand || existingPhone.brand,
        model: model || existingPhone.model,
        storage: storage !== undefined ? storage : existingPhone.storage,
        color: color !== undefined ? color : existingPhone.color,
        purchasePrice: purchasePrice !== undefined ? parseFloat(purchasePrice) : existingPhone.purchasePrice,
        salePrice: salePrice !== undefined ? (salePrice ? parseFloat(salePrice) : null) : existingPhone.salePrice,
        status: status || existingPhone.status,
        warrantyExpiry: warrantyExpiry !== undefined ? (warrantyExpiry ? new Date(warrantyExpiry) : null) : existingPhone.warrantyExpiry,
      },
    });

    return NextResponse.json(updatedPhone);
  } catch (error) {
    console.error('Error updating phone:', error);
    return NextResponse.json(
      { error: 'Failed to update phone' },
      { status: 500 }
    );
  }
}
