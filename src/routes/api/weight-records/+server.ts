import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse, WeightRecord } from '$lib/types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();

		const { rabbitId, weight, recordDate, notes } = body;

		if (!rabbitId || !weight || !recordDate) {
			const response: ApiResponse<null> = {
				data: null,
				error: '缺少必要参数',
				success: false
			};
			return json(response, { status: 400 });
		}

		const rabbit = dataService.getRabbitById(rabbitId);
		if (!rabbit) {
			const response: ApiResponse<null> = {
				data: null,
				error: '兔子不存在',
				success: false
			};
			return json(response, { status: 404 });
		}

		const newRecord: Omit<WeightRecord, 'id' | 'createdAt'> = {
			rabbitId,
			weight: Number(weight),
			recordDate: new Date(recordDate),
			notes: notes || null,
			isAbnormal: false,
			abnormalReason: null
		};

		const createdRecord = dataService.addWeightRecord(newRecord);

		const response: ApiResponse<typeof createdRecord> = {
			data: createdRecord,
			error: null,
			success: true
		};

		return json(response, { status: 201 });
	} catch (error) {
		const response: ApiResponse<null> = {
			data: null,
			error: error instanceof Error ? error.message : '未知错误',
			success: false
		};

		return json(response, { status: 500 });
	}
};
