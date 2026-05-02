import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TicketStatus } from '@prisma/client';
import { getNextStatus, getPreviousStatus } from '@/lib/utils';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const { newStatus, notes, operator } = body;
    
    if (!newStatus) {
      return NextResponse.json(
        { success: false, error: '请提供新状态' },
        { status: 400 }
      );
    }
    
    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });
    
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: '工单不存在' },
        { status: 404 }
      );
    }
    
    const updatedTicket = await prisma.$transaction(async (tx) => {
      const historyEntry = await tx.statusHistoryEntry.create({
        data: {
          ticketId: id,
          status: newStatus as TicketStatus,
          notes: notes || null,
          operator: operator || '系统',
        },
      });
      
      const updated = await tx.ticket.update({
        where: { id },
        data: {
          status: newStatus as TicketStatus,
        },
        include: {
          statusHistory: {
            orderBy: { timestamp: 'asc' },
          },
          images: true,
          inspection: true,
        },
      });
      
      return updated;
    });
    
    return NextResponse.json({
      success: true,
      data: updatedTicket,
    });
  } catch (error) {
    console.error('Error updating ticket status:', error);
    return NextResponse.json(
      { success: false, error: '更新工单状态失败' },
      { status: 500 }
    );
  }
}
