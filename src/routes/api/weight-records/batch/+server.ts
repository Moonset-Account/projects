import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse, WeightRecord } from '$lib/types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();

		const { records } = body;

		if (!records || !Array.isArray(records) || records.length === 0) {
			const response: ApiResponse<null> = {
				data: null,
				error: '缺少记录数据',
				success: false
			};
			return json(response, { status: 400 });
		}

		const newRecords: Omit<WeightRecord, 'id' | 'createdAt'>[] = records.map((r: any) => ({
			rabbitId: r.rabbitId,
			weight: Number(r.weight),
			recordDate: new Date(r.recordDate),
			notes: r.notes || null,
			isAbnormal: false,
			abnormalReason: null
		}));

		const createdRecords = dataService.addWeightRecordsBatch(newRecords);

		const response: ApiResponse<{ count: number; records: WeightRecord[] }> = {
			data: { count: createdRecords.length, records: createdRecords },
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
