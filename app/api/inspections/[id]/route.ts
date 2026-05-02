import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { QualityRating, DispositionType } from '@prisma/client';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const inspection = await prisma.inspection.findUnique({
      where: { id },
      include: {
        ticket: {
          include: {
            images: {
              include: {
                annotation: {
                  include: {
                    markings: true,
                  },
                },
              },
            },
            statusHistory: true,
          },
        },
      },
    });
    
    if (!inspection) {
      return NextResponse.json(
        { success: false, error: '质检记录不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: inspection,
    });
  } catch (error) {
    console.error('Error fetching inspection:', error);
    return NextResponse.json(
      { success: false, error: '获取质检记录失败' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const {
      qualityRating,
      inspectionNotes,
      inspectorName,
      disposition,
      dispositionNotes,
      estimatedValue,
      costLoss,
      repairCost,
    } = body;
    
    const updateData: any = {};
    
    if (qualityRating) updateData.qualityRating = qualityRating as QualityRating;
    if (inspectionNotes !== undefined) updateData.inspectionNotes = inspectionNotes || null;
    if (inspectorName !== undefined) updateData.inspectorName = inspectorName || null;
    if (disposition) updateData.disposition = disposition as DispositionType;
    if (dispositionNotes !== undefined) updateData.dispositionNotes = dispositionNotes || null;
    if (estimatedValue !== undefined) updateData.estimatedValue = estimatedValue ? parseFloat(estimatedValue) : null;
    if (costLoss !== undefined) updateData.costLoss = costLoss ? parseFloat(costLoss) : null;
    if (repairCost !== undefined) updateData.repairCost = repairCost ? parseFloat(repairCost) : null;
    
    const inspection = await prisma.inspection.update({
      where: { id },
      data: updateData,
      include: {
        ticket: {
          include: {
            images: true,
          },
        },
      },
    });
    
    return NextResponse.json({
      success: true,
      data: inspection,
    });
  } catch (error) {
    console.error('Error updating inspection:', error);
    return NextResponse.json(
      { success: false, error: '更新质检记录失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    await prisma.inspection.delete({
      where: { id },
    });
    
    return NextResponse.json({
      success: true,
      message: '质检记录已删除',
    });
  } catch (error) {
    console.error('Error deleting inspection:', error);
    return NextResponse.json(
      { success: false, error: '删除质检记录失败' },
      { status: 500 }
    );
  }
}
