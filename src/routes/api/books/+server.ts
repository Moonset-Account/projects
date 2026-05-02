import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';
import type { BookCondition } from '@prisma/client';

export async function GET() {
	try {
		const books = await prisma.book.findMany({
			orderBy: { createdAt: 'desc' },
			include: {
				_count: {
					select: { borrowRecords: true }
				}
			}
		});
		return json({ success: true, data: books });
	} catch (error) {
		return json({ success: false, error: '获取书籍列表失败' }, { status: 500 });
	}
}

export async function POST({ request }: RequestEvent) {
	try {
		const body = await request.json();
		
		const {
			isbn,
			title,
			author,
			publisher,
			publishDate,
			coverImage,
			description,
			category,
			condition,
			conditionNote,
			shelfLocation,
			purchasePrice,
			sellingPrice,
			stock
		} = body;

		if (!isbn || !title || !author) {
			return json(
				{ success: false, error: 'ISBN、书名和作者为必填项' },
				{ status: 400 }
			);
		}

		const existingBook = await prisma.book.findUnique({
			where: { isbn }
		});

		if (existingBook) {
			const updatedBook = await prisma.book.update({
				where: { isbn },
				data: {
					stock: existingBook.stock + (stock || 1),
					isAvailable: true
				}
			});
			return json({ success: true, data: updatedBook, message: '库存已更新' });
		}

		const newBook = await prisma.book.create({
			data: {
				isbn,
				title,
				author,
				publisher: publisher || null,
				publishDate: publishDate ? new Date(publishDate) : null,
				coverImage: coverImage || null,
				description: description || null,
				category: category || null,
				condition: (condition as BookCondition) || 'GOOD',
				conditionNote: conditionNote || null,
				shelfLocation: shelfLocation || null,
				purchasePrice: purchasePrice || 0,
				sellingPrice: sellingPrice || 0,
				stock: stock || 1
			}
		});

		return json({ success: true, data: newBook });
	} catch (error) {
		console.error('创建书籍错误:', error);
		return json({ success: false, error: '创建书籍失败' }, { status: 500 });
	}
}
