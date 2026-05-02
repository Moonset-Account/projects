import prisma from '~/lib/db';
import { APIEvent, json } from '@solidjs/start/server';
import { generateInvoiceNumber } from '~/lib/utils';

export async function GET({ request }: APIEvent) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const clientId = url.searchParams.get('clientId');

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (clientId) {
      where.clientId = clientId;
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        client: true,
        project: true,
      },
      orderBy: {
        issueDate: 'desc',
      },
    });

    return json({ data: invoices, success: true });
  } catch (error) {
    return json(
      { success: false, message: '获取发票列表失败', error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST({ request }: APIEvent) {
  try {
    const body = await request.json();
    const {
      clientId,
      projectId,
      issueDate,
      dueDate,
      amount,
      status,
      notes,
    } = body;

    if (!clientId || !issueDate || !dueDate || !amount) {
      return json(
        { success: false, message: '缺少必要的字段' },
        { status: 400 }
      );
    }

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(),
        clientId,
        projectId: projectId || null,
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        amount: parseFloat(amount),
        status: status || 'DRAFT',
        notes,
      },
      include: {
        client: true,
        project: true,
      },
    });

    return json({ data: invoice, success: true }, { status: 201 });
  } catch (error) {
    return json(
      { success: false, message: '创建发票失败', error: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT({ request }: APIEvent) {
  try {
    const body = await request.json();
    const { id, status, paymentDate, ...rest } = body;

    if (!id) {
      return json(
        { success: false, message: '缺少必要的字段' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (paymentDate) updateData.paymentDate = new Date(paymentDate);
    Object.assign(updateData, rest);

    const invoice = await prisma.invoice.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
        project: true,
      },
    });

    return json({ data: invoice, success: true });
  } catch (error) {
    return json(
      { success: false, message: '更新发票失败', error: String(error) },
      { status: 500 }
    );
  }
}
