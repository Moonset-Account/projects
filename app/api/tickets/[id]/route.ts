import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TicketStatus, ReturnReason } from '@prisma/client';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        statusHistory: {
          orderBy: { timestamp: 'asc' },
        },
        images: {
          include: {
            annotation: {
              include: {
                markings: true,
              },
            },
          },
        },
        inspection: true,
      },
    });
    
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: '工单不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return NextResponse.json(
      { success: false, error: '获取工单详情失败' },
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
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      productName,
      productSku,
      purchasePrice,
      returnReason,
      reasonDetails,
      trackingNumber,
      logisticsCompany,
    } = body;
    
    const updateData: any = {};
    
    if (orderNumber) updateData.orderNumber = orderNumber;
    if (customerName) updateData.customerName = customerName;
    if (customerEmail !== undefined) updateData.customerEmail = customerEmail || null;
    if (customerPhone !== undefined) updateData.customerPhone = customerPhone || null;
    if (productName) updateData.productName = productName;
    if (productSku !== undefined) updateData.productSku = productSku || null;
    if (purchasePrice) updateData.purchasePrice = parseFloat(purchasePrice);
    if (returnReason) updateData.returnReason = returnReason as ReturnReason;
    if (reasonDetails !== undefined) updateData.reasonDetails = reasonDetails || null;
    if (trackingNumber !== undefined) updateData.trackingNumber = trackingNumber || null;
    if (logisticsCompany !== undefined) updateData.logisticsCompany = logisticsCompany || null;
    
    const ticket = await prisma.ticket.update({
      where: { id },
      data: updateData,
      include: {
        statusHistory: {
          orderBy: { timestamp: 'asc' },
        },
        images: true,
        inspection: true,
      },
    });
    
    return NextResponse.json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    console.error('Error updating ticket:', error);
    return NextResponse.json(
      { success: false, error: '更新工单失败' },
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
    
    await prisma.ticket.delete({
      where: { id },
    });
    
    return NextResponse.json({
      success: true,
      message: '工单已删除',
    });
  } catch (error) {
    console.error('Error deleting ticket:', error);
    return NextResponse.json(
      { success: false, error: '删除工单失败' },
      { status: 500 }
    );
  }
}
