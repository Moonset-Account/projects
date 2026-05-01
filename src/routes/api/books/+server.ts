import { json, type RequestHandler } from '@sveltejs/kit';
import { mockBooks, mockPlatforms, mockPriceRecords, mockInventories, mockPriceTrendData } from '$lib/mockData';

export const GET: RequestHandler = async ({ url }) => {
	const isbn = url.searchParams.get('isbn');

	if (!isbn) {
		return json({ error: 'ISBN is required' }, { status: 400 });
	}

	// 模拟数据库查询延迟
	await new Promise((resolve) => setTimeout(resolve, 500));

	const book = mockBooks.find((b) => b.isbn === isbn);

	if (!book) {
		return json({ error: 'Book not found' }, { status: 404 });
	}

	const priceRecords = mockPriceRecords.filter((r) => r.bookId === book.id);
	const inventories = mockInventories.filter((i) => i.bookId === book.id);

	const enrichedPriceRecords = priceRecords.map((record) => ({
		...record,
		platform: mockPlatforms.find((p) => p.id === record.platformId)
	}));

	const enrichedInventories = inventories.map((inv) => ({
		...inv,
		platform: mockPlatforms.find((p) => p.id === inv.platformId)
	}));

	return json({
		book,
		priceRecords: enrichedPriceRecords,
		inventories: enrichedInventories,
		priceTrendData: mockPriceTrendData
	});
};
