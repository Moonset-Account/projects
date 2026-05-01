import { json, type RequestHandler } from '@sveltejs/kit';
import { mockPlatforms } from '$lib/mockData';

export const GET: RequestHandler = async () => {
	// 模拟数据库查询延迟
	await new Promise((resolve) => setTimeout(resolve, 200));

	return json({
		platforms: mockPlatforms.filter((p) => p.isActive)
	});
};
