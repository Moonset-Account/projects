import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';

export async function GET() {
	try {
		const readers = await prisma.reader.findMany({
			orderBy: { createdAt: 'desc' },
			include: {
				_count: {
					select: { borrowRecords: true }
				}
			}
		});
		return json({ success: true, data: readers });
	} catch (error) {
		return json({ success: false, error: '获取读者列表失败' }, { status: 500 });
	}
}

export async function POST({ request }: RequestEvent) {
	try {
		const body = await request.json();
		const { name, phone, email, isActive } = body;

		if (!name || !phone) {
			return json(
				{ success: false, error: '姓名和手机号为必填项' },
				{ status: 400 }
			);
		}

		const existingReader = await prisma.reader.findUnique({
			where: { phone }
		});

		if (existingReader) {
			return json({ success: true, data: existingReader, message: '读者已存在' });
		}

		const newReader = await prisma.reader.create({
			data: {
				name,
				phone,
				email: email || null,
				isActive: isActive !== undefined ? isActive : true
			}
		});

		return json({ success: true, data: newReader });
	} catch (error) {
		console.error('创建读者错误:', error);
		return json({ success: false, error: '创建读者失败' }, { status: 500 });
	}
}
