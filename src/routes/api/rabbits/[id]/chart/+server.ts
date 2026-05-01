import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse } from '$lib/types';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const rabbit = dataService.getRabbitById(params.id);

		if (!rabbit) {
			const response: ApiResponse<null> = {
				data: null,
				error: '兔子不存在',
				success: false
			};
			return json(response, { status: 404 });
		}

		const chartData = dataService.getWeightChartData(params.id);

		const response: ApiResponse<typeof chartData> = {
			data: chartData,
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
