import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';

export async function GET() {
	try {
		const [
			totalBooks,
			availableBooks,
			totalReaders,
			activeReaders,
			activeBorrows,
			overdueBorrows,
			returnedBorrows
		] = await Promise.all([
			prisma.book.count(),
			prisma.book.count({ where: { isAvailable: true, stock: { gt: 0 } } }),
			prisma.reader.count(),
			prisma.reader.count({ where: { isActive: true } }),
			prisma.borrowRecord.count({ where: { status: 'BORROWED' } }),
			prisma.borrowRecord.count({ where: { status: 'OVERDUE' } }),
			prisma.borrowRecord.count({ where: { status: 'RETURNED' } })
		]);

		const totalStock = await prisma.book.aggregate({
			_sum: {
				stock: true
			}
		});

		const totalLateFee = await prisma.borrowRecord.aggregate({
			_sum: {
				lateFee: true
			}
		});

		const recentBorrows = await prisma.borrowRecord.findMany({
			take: 5,
			orderBy: { borrowDate: 'desc' },
			include: {
				book: true,
				reader: true
			}
		});

		const topReaders = await prisma.reader.findMany({
			take: 5,
			orderBy: { points: 'desc' },
			include: {
				_count: {
					select: { borrowRecords: true }
				}
			}
		});

		return json({
			success: true,
			data: {
				books: {
					total: totalBooks,
					available: availableBooks,
					totalStock: totalStock._sum.stock || 0
				},
				readers: {
					total: totalReaders,
					active: activeReaders
				},
				borrows: {
					active: activeBorrows,
					overdue: overdueBorrows,
					returned: returnedBorrows,
					totalLateFee: totalLateFee._sum.lateFee || 0
				},
				recentBorrows,
				topReaders
			}
		});
	} catch (error) {
		console.error('获取统计数据错误:', error);
		return json({ success: false, error: '获取统计数据失败' }, { status: 500 });
	}
}
