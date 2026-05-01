import type { PageServerLoad } from './$types';
import { dataService } from '$lib/data-service';

export const load: PageServerLoad = async ({ url }) => {
	const group = url.searchParams.get('group') || 'all';
	const selectedRabbitId = url.searchParams.get('rabbit');

	const rabbitsWithStats = dataService.getRabbitsWithStats();
	const groups = dataService.getGroups();

	let filteredRabbits = rabbitsWithStats;
	if (group !== 'all') {
		filteredRabbits = rabbitsWithStats.filter((r) => r.groupName === group);
	}

	let selectedRabbit = null;
	let chartData = null;
	let weightRecords = null;

	if (selectedRabbitId) {
		selectedRabbit = rabbitsWithStats.find((r) => r.id === selectedRabbitId);
		if (selectedRabbit) {
			chartData = dataService.getWeightChartData(selectedRabbitId);
			weightRecords = dataService.getWeightRecordsByRabbit(selectedRabbitId);
		}
	}

	const totalRabbits = rabbitsWithStats.length;
	const totalRecords = dataService.getWeightRecords().length;
	const abnormalRecords = dataService.getWeightRecords().filter((r) => r.isAbnormal).length;
	const groupsCount = groups.length - 1;

	return {
		rabbits: filteredRabbits,
		groups,
		selectedGroup: group,
		selectedRabbit,
		chartData,
		weightRecords,
		stats: {
			totalRabbits,
			totalRecords,
			abnormalRecords,
			groupsCount
		},
		allRabbits: rabbitsWithStats
	};
};
