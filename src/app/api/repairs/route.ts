import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      phoneId,
      category,
      item,
      cost,
      technician,
      status,
      notes,
    } = body;

    if (!phoneId || !category || !item || cost === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const repair = await prisma.repair.create({
      data: {
        phoneId,
        category,
        item,
        cost: parseFloat(cost),
        technician,
        status: status || 'PENDING',
        notes,
      },
    });

    const phone = await prisma.phone.update({
      where: { id: phoneId },
      data: { status: 'REPAIRING' },
    });

    return NextResponse.json(repair, { status: 201 });
  } catch (error) {
    console.error('Error creating repair:', error);
    return NextResponse.json(
      { error: 'Failed to create repair' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const {
      id,
      phoneId,
      category,
      item,
      cost,
      technician,
      status,
      notes,
      completedAt,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Repair ID is required' },
        { status: 400 }
      );
    }

    const existingRepair = await prisma.repair.findUnique({
      where: { id },
    });

    if (!existingRepair) {
      return NextResponse.json(
        { error: 'Repair not found' },
        { status: 404 }
      );
    }

    const updatedRepair = await prisma.repair.update({
      where: { id },
      data: {
        category: category || existingRepair.category,
        item: item || existingRepair.item,
        cost: cost !== undefined ? parseFloat(cost) : existingRepair.cost,
        technician: technician !== undefined ? technician : existingRepair.technician,
        status: status || existingRepair.status,
        notes: notes !== undefined ? notes : existingRepair.notes,
        completedAt: status === 'COMPLETED' ? new Date() : completedAt ? new Date(completedAt) : null,
      },
    });

    return NextResponse.json(updatedRepair);
  } catch (error) {
    console.error('Error updating repair:', error);
    return NextResponse.json(
      { error: 'Failed to update repair' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Repair ID is required' },
        { status: 400 }
      );
    }

    await prisma.repair.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting repair:', error);
    return NextResponse.json(
      { error: 'Failed to delete repair' },
      { status: 500 }
    );
  }
}
