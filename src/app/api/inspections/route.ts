import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      phoneId,
      conditionGrade,
      defectLevel,
      estimatedValue,
      notes,
      photos,
      tests,
    } = body;

    if (!phoneId || !conditionGrade || !defectLevel || estimatedValue === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const existingInspection = await prisma.inspection.findUnique({
      where: { phoneId },
    });

    let inspection;

    if (existingInspection) {
      inspection = await prisma.inspection.update({
        where: { phoneId },
        data: {
          conditionGrade,
          defectLevel,
          estimatedValue: parseFloat(estimatedValue),
          notes,
          photos: photos ? JSON.stringify(photos) : null,
        },
      });

      await prisma.testItem.deleteMany({
        where: { inspectionId: inspection.id },
      });
    } else {
      inspection = await prisma.inspection.create({
        data: {
          phoneId,
          conditionGrade,
          defectLevel,
          estimatedValue: parseFloat(estimatedValue),
          notes,
          photos: photos ? JSON.stringify(photos) : null,
        },
      });
    }

    if (tests && tests.length > 0) {
      await prisma.testItem.createMany({
        data: tests.map((test: any) => ({
          inspectionId: inspection.id,
          category: test.category,
          name: test.name,
          passed: test.passed,
          notes: test.notes,
        })),
      });
    }

    const phone = await prisma.phone.update({
      where: { id: phoneId },
      data: { status: 'INSPECTION' },
    });

    const fullInspection = await prisma.inspection.findUnique({
      where: { id: inspection.id },
      include: { tests: true },
    });

    return NextResponse.json({
      ...fullInspection,
      photos: fullInspection?.photos ? JSON.parse(fullInspection.photos) : [],
    }, { status: existingInspection ? 200 : 201 });
  } catch (error) {
    console.error('Error creating/updating inspection:', error);
    return NextResponse.json(
      { error: 'Failed to create/update inspection' },
      { status: 500 }
    );
  }
}
