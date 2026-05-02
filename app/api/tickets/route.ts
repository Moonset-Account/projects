import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { ReturnReason, TicketStatus } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as TicketStatus | null;
    const search = searchParams.get('search') || '';
    
    let where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { productName: { contains: search, mode: 'insensitive' } },
        { productSku: { contains: search, mode: 'insensitive' } },
        { trackingNumber: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    const tickets = await prisma.ticket.findMany({
      where,
      include: {
        statusHistory: {
          orderBy: { timestamp: 'asc' },
        },
        images: true,
        inspection: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json({
      success: true,
      data: tickets,
    });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json(
      { success: false, error: '获取工单列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const {
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      productId,
      productName,
      productSku,
      productImageUrl,
      purchasePrice,
      returnReason,
      reasonDetails,
      trackingNumber,
      logisticsCompany,
    } = body;
    
    if (!orderNumber || !customerName || !productId || !productName || !purchasePrice || !returnReason) {
      return NextResponse.json(
        { success: false, error: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    const ticket = await prisma.ticket.create({
      data: {
        orderNumber,
        customerName,
        customerEmail: customerEmail || null,
        customerPhone: customerPhone || null,
        productId,
        productName,
        productSku: productSku || null,
        productImageUrl: productImageUrl || null,
        purchasePrice: parseFloat(purchasePrice),
        returnReason: returnReason as ReturnReason,
        reasonDetails: reasonDetails || null,
        trackingNumber: trackingNumber || null,
        logisticsCompany: logisticsCompany || null,
        status: TicketStatus.CREATED,
        statusHistory: {
          create: {
            status: TicketStatus.CREATED,
            notes: '工单已创建',
            operator: '系统',
          },
        },
      },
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
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating ticket:', error);
    return NextResponse.json(
      { success: false, error: '创建工单失败' },
      { status: 500 }
    );
  }
}
