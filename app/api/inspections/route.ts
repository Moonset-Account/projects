import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { QualityRating, DispositionType } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const qualityRating = searchParams.get('qualityRating') as QualityRating | null;
    const disposition = searchParams.get('disposition') as DispositionType | null;
    
    let where: any = {};
    
    if (qualityRating) {
      where.qualityRating = qualityRating;
    }
    
    if (disposition) {
      where.disposition = disposition;
    }
    
    const inspections = await prisma.inspection.findMany({
      where,
      include: {
        ticket: {
          include: {
            images: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json({
      success: true,
      data: inspections,
    });
  } catch (error) {
    console.error('Error fetching inspections:', error);
    return NextResponse.json(
      { success: false, error: '获取质检记录失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const {
      ticketId,
      qualityRating,
      inspectionNotes,
      inspectorName,
      disposition,
      dispositionNotes,
      estimatedValue,
      costLoss,
      repairCost,
    } = body;
    
    if (!ticketId || !qualityRating || !disposition) {
      return NextResponse.json(
        { success: false, error: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    const existingInspection = await prisma.inspection.findUnique({
      where: { ticketId },
    });
    
    if (existingInspection) {
      return NextResponse.json(
        { success: false, error: '该工单已存在质检记录' },
        { status: 400 }
      );
    }
    
    const inspection = await prisma.inspection.create({
      data: {
        ticketId,
        qualityRating: qualityRating as QualityRating,
        inspectionNotes: inspectionNotes || null,
        inspectorName: inspectorName || null,
        disposition: disposition as DispositionType,
        dispositionNotes: dispositionNotes || null,
        estimatedValue: estimatedValue ? parseFloat(estimatedValue) : null,
        costLoss: costLoss ? parseFloat(costLoss) : null,
        repairCost: repairCost ? parseFloat(repairCost) : null,
        completedAt: new Date(),
      },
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
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating inspection:', error);
    return NextResponse.json(
      { success: false, error: '创建质检记录失败' },
      { status: 500 }
    );
  }
}
