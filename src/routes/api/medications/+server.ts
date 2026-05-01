import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse } from '$lib/types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const activeOnly = url.searchParams.get('active') === 'true';

		let medications;
		if (activeOnly) {
			medications = dataService.getActiveMedications();
		} else {
			medications = dataService.getMedications();
		}

		const response: ApiResponse<typeof medications> = {
			data: medications,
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
