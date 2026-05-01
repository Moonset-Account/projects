import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse } from '$lib/types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const format = url.searchParams.get('format') || 'json';
		const dosages = dataService.calculateDosages();

		if (format === 'csv') {
			const headers = ['编号', '名称', '体重(g)', ...dosages[0]?.medications.map((m) => `${m.medicationName} (${m.unit})`) || [], '总剂量'];

			const rows = dosages.map((d) => [
				d.rabbitIdentifier,
				d.rabbitName,
				d.weight.toString(),
				...d.medications.map((m) => m.dosage.toString()),
				d.totalDailyDosage.toString()
			]);

			const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

			return new Response(csvContent, {
				headers: {
					'Content-Type': 'text/csv; charset=utf-8',
					'Content-Disposition': `attachment; filename="dosages-${new Date().toISOString().split('T')[0]}.csv"`
				}
			});
		}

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
