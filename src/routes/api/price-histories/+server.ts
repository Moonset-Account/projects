import { json, type RequestHandler } from '@sveltejs/kit';
import { mockPriceHistories, mockBooks, mockPlatforms } from '$lib/mockData';

export const GET: RequestHandler = async ({ url }) => {
	const platformIds = url.searchParams.getAll('platformId');
	const searchQuery = url.searchParams.get('search');
	const limit = url.searchParams.get('limit');

	// 模拟数据库查询延迟
	await new Promise((resolve) => setTimeout(resolve, 300));

	let filtered = [...mockPriceHistories];

	if (platformIds.length > 0) {
		filtered = filtered.filter((h) => platformIds.includes(h.platformId));
	}

	if (searchQuery) {
		filtered = filtered.filter((h) => {
			const book = mockBooks.find((b) => b.id === h.bookId);
			return (
				book &&
				(book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					book.isbn.includes(searchQuery))
			);
		});
	}

	if (limit) {
		filtered = filtered.slice(0, parseInt(limit, 10));
	}

	const enriched = filtered.map((h) => ({
		...h,
		book: mockBooks.find((b) => b.id === h.bookId),
		platform: mockPlatforms.find((p) => p.id === h.platformId)
	}));

	return json({
		priceHistories: enriched,
		total: mockPriceHistories.length
	});
};
