import { json, type RequestHandler } from '@sveltejs/kit';
import { mockOperationLogs, mockBooks, mockPlatforms } from '$lib/mockData';

export const GET: RequestHandler = async ({ url }) => {
	const platformIds = url.searchParams.getAll('platformId');
	const searchQuery = url.searchParams.get('search');
	const status = url.searchParams.get('status');

	// 模拟数据库查询延迟
	await new Promise((resolve) => setTimeout(resolve, 300));

	let filtered = [...mockOperationLogs];

	if (platformIds.length > 0) {
		filtered = filtered.filter((log) => log.platformId && platformIds.includes(log.platformId));
	}

	if (searchQuery) {
		filtered = filtered.filter((log) => {
			const book = log.bookId ? mockBooks.find((b) => b.id === log.bookId) : null;
			return (
				book &&
				(book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					book.isbn.includes(searchQuery))
			);
		});
	}

	if (status) {
		filtered = filtered.filter((log) => log.status === status);
	}

	const enriched = filtered.map((log) => ({
		...log,
		book: log.bookId ? mockBooks.find((b) => b.id === log.bookId) : null,
		platform: log.platformId ? mockPlatforms.find((p) => p.id === log.platformId) : null
	}));

	return json({
		logs: enriched,
		total: mockOperationLogs.length,
		failedCount: mockOperationLogs.filter((log) => log.status === 'failed').length
	});
};
