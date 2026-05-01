import { json, type RequestHandler } from '@sveltejs/kit';
import { mockInventories, mockBooks, mockPlatforms } from '$lib/mockData';

export const GET: RequestHandler = async ({ url }) => {
	const platformIds = url.searchParams.getAll('platformId');
	const searchQuery = url.searchParams.get('search');

	// 模拟数据库查询延迟
	await new Promise((resolve) => setTimeout(resolve, 300));

	let filtered = mockInventories;

	if (platformIds.length > 0) {
		filtered = filtered.filter((inv) => platformIds.includes(inv.platformId));
	}

	if (searchQuery) {
		filtered = filtered.filter((inv) => {
			const book = mockBooks.find((b) => b.id === inv.bookId);
			return (
				book &&
				(book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					book.isbn.includes(searchQuery))
			);
		});
	}

	const enriched = filtered.map((inv) => ({
		...inv,
		book: mockBooks.find((b) => b.id === inv.bookId),
		platform: mockPlatforms.find((p) => p.id === inv.platformId)
	}));

	return json({
		inventories: enriched,
		total: mockInventories.length,
		lowStockCount: mockInventories.filter((inv) => inv.isLowStock).length
	});
};
