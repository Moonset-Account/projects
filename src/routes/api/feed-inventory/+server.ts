import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse } from '$lib/types';

export const GET: RequestHandler = async () => {
	try {
		const inventory = dataService.getFeedInventory();

		const response: ApiResponse<typeof inventory> = {
			data: inventory,
			error: null,
			success: true
		};

		return json(response);
	} catch (error) {
		const response: ApiResponse<null> = {
			data: null,
			error: error instanceof Error ? error.message : '未知错误',
			success: false
		};

		return json(response, { status: 500 });
	}
};

export const PUT: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { feedId, quantity } = body;

		if (!feedId || quantity === undefined) {
			const response: ApiResponse<null> = {
				data: null,
				error: '缺少必要参数',
				success: false
			};
			return json(response, { status: 400 });
		}

		const updatedFeed = dataService.updateFeedQuantity(feedId, Number(quantity));

		if (!updatedFeed) {
			const response: ApiResponse<null> = {
				data: null,
				error: '饲料不存在',
				success: false
			};
			return json(response, { status: 404 });
		}

		const response: ApiResponse<typeof updatedFeed> = {
			data: updatedFeed,
			error: null,
			success: true
		};

		return json(response);
	} catch (error) {
		const response: ApiResponse<null> = {
			data: null,
			error: error instanceof Error ? error.message : '未知错误',
			success: false
		};

		return json(response, { status: 500 });
	}
};
