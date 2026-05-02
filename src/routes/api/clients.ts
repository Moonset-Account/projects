import prisma from '~/lib/db';
import { APIEvent, json } from '@solidjs/start/server';

export async function GET({ request }: APIEvent) {
  try {
    const clients = await prisma.client.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return json({ data: clients, success: true });
  } catch (error) {
    return json(
      { success: false, message: '获取客户列表失败', error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST({ request }: APIEvent) {
  try {
    const body = await request.json();
    const { name, email, phone, address, taxId, paymentTerms, notes } = body;

    if (!name) {
      return json(
        { success: false, message: '缺少必要的字段' },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        name,
        email,
        phone,
        address,
        taxId,
        paymentTerms: paymentTerms ? parseInt(paymentTerms) : 30,
        notes,
      },
    });

    return json({ data: client, success: true }, { status: 201 });
  } catch (error) {
    return json(
      { success: false, message: '创建客户失败', error: String(error) },
      { status: 500 }
    );
  }
}
