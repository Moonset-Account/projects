import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(request: Request, { params }: Params) {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: {
        id: params.id,
      },
      include: {
        defects: true,
        preparationItems: true,
        images: true,
        documents: true,
        expenses: true,
      },
    });

    if (!vehicle) {
      return NextResponse.json(
        { error: 'Vehicle not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(vehicle);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch vehicle' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const {
      vin,
      licensePlate,
      brand,
      model,
      year,
      mileage,
      color,
      intakePrice,
      estimatedMarketPrice,
      status,
      salePrice,
      salesPerson,
      saleDate,
    } = body;

    const vehicle = await prisma.vehicle.update({
      where: {
        id: params.id,
      },
      data: {
        vin,
        licensePlate,
        brand,
        model,
        year: year ? Number(year) : undefined,
        mileage: mileage ? Number(mileage) : undefined,
        color,
        intakePrice: intakePrice ? Number(intakePrice) : undefined,
        estimatedMarketPrice: estimatedMarketPrice
          ? Number(estimatedMarketPrice)
          : null,
        status,
        salePrice: salePrice ? Number(salePrice) : null,
        salesPerson,
        saleDate: saleDate ? new Date(saleDate) : null,
      },
      include: {
        defects: true,
        preparationItems: true,
        images: true,
        documents: true,
        expenses: true,
      },
    });

    return NextResponse.json(vehicle);
  } catch (error) {
    console.error('Error updating vehicle:', error);
    return NextResponse.json(
      { error: 'Failed to update vehicle' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    await prisma.vehicle.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete vehicle' },
      { status: 500 }
    );
  }
}
