import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { BorrowStatus } from '@prisma/client';

export async function GET() {
	try {
		const today = new Date();
		const overdueRecords = await prisma.borrowRecord.updateMany({
			where: {
				status: 'BORROWED',
				dueDate: {
					lt: today
				}
			},
			data: {
				status: 'OVERDUE'
			}
		});

		const borrowRecords = await prisma.borrowRecord.findMany({
			orderBy: { borrowDate: 'desc' },
			include: {
				book: true,
				reader: true
			}
		});

		return json({ success: true, data: borrowRecords });
	} catch (error) {
		console.error('获取借阅记录错误:', error);
		return json({ success: false, error: '获取借阅记录失败' }, { status: 500 });
	}
}

export async function POST({ request }: RequestEvent) {
	try {
		const body = await request.json();
		const { bookId, readerId, borrowDate, dueDate } = body;

		if (!bookId || !readerId) {
			return json(
				{ success: false, error: '书籍和读者为必填项' },
				{ status: 400 }
			);
		}

		const book = await prisma.book.findUnique({
			where: { id: bookId }
		});

		if (!book) {
			return json({ success: false, error: '书籍不存在' }, { status: 404 });
		}

		if (book.stock <= 0) {
			return json({ success: false, error: '书籍库存不足' }, { status: 400 });
		}

		const reader = await prisma.reader.findUnique({
			where: { id: readerId }
		});

		if (!reader) {
			return json({ success: false, error: '读者不存在' }, { status: 404 });
		}

		const borrowDateVal = borrowDate ? new Date(borrowDate) : new Date();
		const dueDateVal = dueDate ? new Date(dueDate) : new Date(borrowDateVal.getTime() + 14 * 24 * 60 * 60 * 1000);

		const newRecord = await prisma.$transaction(async (tx) => {
			const record = await tx.borrowRecord.create({
				data: {
					bookId,
					readerId,
					borrowDate: borrowDateVal,
					dueDate: dueDateVal,
					status: 'BORROWED'
				},
				include: {
					book: true,
					reader: true
				}
			});

			await tx.book.update({
				where: { id: bookId },
				data: {
					stock: {
						decrement: 1
					},
					isAvailable: book.stock - 1 > 0
				}
			});

			return record;
		});

		return json({ success: true, data: newRecord });
	} catch (error) {
		console.error('创建借阅记录错误:', error);
		return json({ success: false, error: '创建借阅记录失败' }, { status: 500 });
	}
}
