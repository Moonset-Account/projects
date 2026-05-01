import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      include: {
        defects: true,
        preparationItems: true,
        images: true,
        documents: true,
        expenses: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return NextResponse.json(vehicles);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch vehicles' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
      defects,
      preparationItems,
      images,
      documents,
    } = body;

    const vehicle = await prisma.vehicle.create({
      data: {
        vin,
        licensePlate,
        brand,
        model,
        year: Number(year),
        mileage: Number(mileage),
        color,
        intakePrice: Number(intakePrice),
        estimatedMarketPrice: estimatedMarketPrice
          ? Number(estimatedMarketPrice)
          : null,
        defects: {
          create: defects?.map((defect: any) => ({
            category: defect.category,
            description: defect.description,
            severity: defect.severity,
            estimatedCost: Number(defect.estimatedCost),
            isFixed: defect.isFixed,
          })),
        },
        preparationItems: {
          create: preparationItems?.map((item: any) => ({
            category: item.category,
            name: item.name,
            description: item.description,
            estimatedCost: Number(item.estimatedCost),
            actualCost: item.actualCost ? Number(item.actualCost) : null,
            isCompleted: item.isCompleted,
            completedAt: item.completedAt ? new Date(item.completedAt) : null,
          })),
        },
        images: {
          create: images?.map((image: any) => ({
            url: image.url,
            category: image.category,
            description: image.description,
          })),
        },
        documents: {
          create: documents?.map((doc: any) => ({
            type: doc.type,
            documentNumber: doc.documentNumber,
            issueDate: doc.issueDate ? new Date(doc.issueDate) : null,
            expiryDate: doc.expiryDate ? new Date(doc.expiryDate) : null,
          })),
        },
      },
      include: {
        defects: true,
        preparationItems: true,
        images: true,
        documents: true,
      },
    });

    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    console.error('Error creating vehicle:', error);
    return NextResponse.json(
      { error: 'Failed to create vehicle' },
      { status: 500 }
    );
  }
}
