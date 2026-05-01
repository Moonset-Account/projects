import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse } from '$lib/types';

export const GET: RequestHandler = async () => {
	try {
		const dosages = dataService.calculateDosages();

		const response: ApiResponse<typeof dosages> = {
			data: dosages,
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
