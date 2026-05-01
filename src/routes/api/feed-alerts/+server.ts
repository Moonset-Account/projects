import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse } from '$lib/types';

export const GET: RequestHandler = async () => {
	try {
		const alerts = dataService.getFeedAlerts();

		const response: ApiResponse<typeof alerts> = {
			data: alerts,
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
