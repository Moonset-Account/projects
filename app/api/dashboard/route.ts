import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TicketStatus, QualityRating, DispositionType } from '@prisma/client';

export async function GET() {
  try {
    const [
      totalTickets,
      ticketsByStatus,
      totalInspections,
      inspectionsByRating,
      inspectionsByDisposition,
      costLossSummary,
      recentTickets,
    ] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.groupBy({
        by: ['status'],
        _count: {
          status: true,
        },
      }),
      prisma.inspection.count(),
      prisma.inspection.groupBy({
        by: ['qualityRating'],
        _count: {
          qualityRating: true,
        },
        _sum: {
          costLoss: true,
          estimatedValue: true,
          repairCost: true,
        },
      }),
      prisma.inspection.groupBy({
        by: ['disposition'],
        _count: {
          disposition: true,
        },
        _sum: {
          costLoss: true,
        },
      }),
      prisma.inspection.aggregate({
        _sum: {
          costLoss: true,
          estimatedValue: true,
          repairCost: true,
          purchasePrice: false,
        },
        _count: true,
      }),
      prisma.ticket.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          inspection: true,
        },
      }),
    ]);

    const statusCounts: Record<string, number> = {};
    ticketsByStatus.forEach(item => {
      statusCounts[item.status] = item._count.status;
    });

    const ratingData = inspectionsByRating.map(item => ({
      rating: item.qualityRating,
      count: item._count.qualityRating,
      totalCostLoss: item._sum.costLoss?.toNumber() || 0,
      totalEstimatedValue: item._sum.estimatedValue?.toNumber() || 0,
    }));

    const dispositionData = inspectionsByDisposition.map(item => ({
      disposition: item.disposition,
      count: item._count.disposition,
      totalCostLoss: item._sum.costLoss?.toNumber() || 0,
    }));

    const dashboardData = {
      summary: {
        totalTickets,
        totalInspections,
        totalCostLoss: costLossSummary._sum.costLoss?.toNumber() || 0,
        totalEstimatedValue: costLossSummary._sum.estimatedValue?.toNumber() || 0,
        totalRepairCost: costLossSummary._sum.repairCost?.toNumber() || 0,
      },
      ticketsByStatus: statusCounts,
      qualityRatings: ratingData,
      dispositions: dispositionData,
      recentTickets: recentTickets.map(ticket => ({
        id: ticket.id,
        orderNumber: ticket.orderNumber,
        productName: ticket.productName,
        status: ticket.status,
        purchasePrice: ticket.purchasePrice.toNumber(),
        createdAt: ticket.createdAt,
        hasInspection: !!ticket.inspection,
      })),
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { success: false, error: '获取看板数据失败' },
      { status: 500 }
    );
  }
}
