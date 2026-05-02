import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { BorrowStatus } from '@prisma/client';

export async function PATCH({ params, request }: RequestEvent) {
	try {
		const { id } = params;
		const body = await request.json();
		const { action, lateFee, notes } = body;

		const record = await prisma.borrowRecord.findUnique({
			where: { id },
			include: { book: true }
		});

		if (!record) {
			return json({ success: false, error: '借阅记录不存在' }, { status: 404 });
		}

		if (action === 'return') {
			const updatedRecord = await prisma.$transaction(async (tx) => {
				const updated = await tx.borrowRecord.update({
					where: { id },
					data: {
						status: 'RETURNED' as BorrowStatus,
						returnDate: new Date(),
						lateFee: lateFee || 0,
						notes: notes || record.notes
					},
					include: { book: true, reader: true }
				});

				await tx.book.update({
					where: { id: record.bookId },
					data: {
						stock: {
							increment: 1
						},
						isAvailable: true
					}
				});

				const borrowCount = await tx.borrowRecord.count({
					where: { readerId: record.readerId, status: 'RETURNED' }
				});

				await tx.reader.update({
					where: { id: record.readerId },
					data: {
						points: {
							increment: 10
						}
					}
				});

				return updated;
			});

			return json({ success: true, data: updatedRecord, message: '书籍已归还，读者获得 10 积分' });
		}

		if (action === 'renew') {
			const newDueDate = new Date(record.dueDate.getTime() + 14 * 24 * 60 * 60 * 1000);

			const updatedRecord = await prisma.borrowRecord.update({
				where: { id },
				data: {
					dueDate: newDueDate,
					status: 'BORROWED' as BorrowStatus,
					notes: notes || record.notes
				},
				include: { book: true, reader: true }
			});

			return json({ success: true, data: updatedRecord, message: '续借成功，延期 14 天' });
		}

		return json({ success: false, error: '无效的操作' }, { status: 400 });
	} catch (error) {
		console.error('更新借阅记录错误:', error);
		return json({ success: false, error: '更新借阅记录失败' }, { status: 500 });
	}
}
