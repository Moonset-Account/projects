import { json, type RequestHandler } from '@sveltejs/kit';
import { dataService } from '$lib/data-service';
import type { ApiResponse, RabbitWithStats } from '$lib/types';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const group = url.searchParams.get('group') || 'all';
		const rabbits = dataService.getRabbitsWithStats();
		
		let filteredRabbits: RabbitWithStats[];
		if (group === 'all') {
			filteredRabbits = rabbits;
		} else {
			filteredRabbits = rabbits.filter((r) => r.groupName === group);
		}

		const groups = dataService.getGroups();

		const response: ApiResponse<{ rabbits: RabbitWithStats[]; groups: string[] }> = {
			data: { rabbits: filteredRabbits, groups },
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
