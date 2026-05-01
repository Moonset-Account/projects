import type { Rabbit, WeightRecord, Medication, FeedInventory } from './types';

export const mockRabbits: Rabbit[] = [
	{
		id: 'rabbit-1',
		name: '小白兔 A1',
		identifier: 'A-001',
		breed: '新西兰白兔',
		gender: '公',
		birthDate: new Date('2026-01-15'),
		groupName: '实验组 A',
		status: 'active',
		notes: '健康状况良好',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	},
	{
		id: 'rabbit-2',
		name: '小白兔 A2',
		identifier: 'A-002',
		breed: '新西兰白兔',
		gender: '母',
		birthDate: new Date('2026-01-16'),
		groupName: '实验组 A',
		status: 'active',
		notes: '健康状况良好',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	},
	{
		id: 'rabbit-3',
		name: '小白兔 B1',
		identifier: 'B-001',
		breed: '新西兰白兔',
		gender: '公',
		birthDate: new Date('2026-01-10'),
		groupName: '对照组 B',
		status: 'active',
		notes: '健康状况良好',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	},
	{
		id: 'rabbit-4',
		name: '小白兔 B2',
		identifier: 'B-002',
		breed: '新西兰白兔',
		gender: '母',
		birthDate: new Date('2026-01-12'),
		groupName: '对照组 B',
		status: 'active',
		notes: '健康状况良好',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	},
	{
		id: 'rabbit-5',
		name: '小白兔 C1',
		identifier: 'C-001',
		breed: '日本大耳白兔',
		gender: '公',
		birthDate: new Date('2025-12-20'),
		groupName: '实验组 C',
		status: 'active',
		notes: '健康状况良好',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	}
];

function generateWeightRecords(rabbitId: string, baseWeight: number, growthRate: number): WeightRecord[] {
	const records: WeightRecord[] = [];
	const today = new Date();

	for (let i = 29; i >= 0; i--) {
		const recordDate = new Date(today);
		recordDate.setDate(recordDate.getDate() - i);

		const daysSinceStart = 30 - i;
		const baseGrowth = daysSinceStart * growthRate;
		const variation = (Math.random() - 0.5) * 50;
		let weight = baseWeight + baseGrowth + variation;

		let isAbnormal = false;
		let abnormalReason: string | null = null;

		if (rabbitId === 'rabbit-1' && i === 15) {
			weight = baseWeight + daysSinceStart * growthRate - 150;
			isAbnormal = true;
			abnormalReason = '体重异常下降，可能与喂食减少有关';
		}

		if (rabbitId === 'rabbit-4' && i === 5) {
			weight = baseWeight + daysSinceStart * growthRate + 200;
			isAbnormal = true;
			abnormalReason = '体重异常增长，需要关注是否水肿';
		}

		records.push({
			id: `record-${rabbitId}-${i}`,
			rabbitId,
			weight: Math.round(weight),
			recordDate,
			notes: isAbnormal ? abnormalReason : null,
			isAbnormal,
			abnormalReason,
			createdAt: recordDate
		});
	}

	return records;
}

export const mockWeightRecords: WeightRecord[] = [
	...generateWeightRecords('rabbit-1', 2000, 15),
	...generateWeightRecords('rabbit-2', 1900, 12),
	...generateWeightRecords('rabbit-3', 2100, 10),
	...generateWeightRecords('rabbit-4', 1850, 8),
	...generateWeightRecords('rabbit-5', 2200, 20)
];

export const mockMedications: Medication[] = [
	{
		id: 'med-1',
		name: '抗生素 A',
		dosagePerKg: 10,
		unit: 'mg/kg',
		isActive: true,
		notes: '每日一次，连续7天',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	},
	{
		id: 'med-2',
		name: '维生素 B 复合物',
		dosagePerKg: 5,
		unit: 'mg/kg',
		isActive: true,
		notes: '每日一次',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	},
	{
		id: 'med-3',
		name: '驱虫药',
		dosagePerKg: 2,
		unit: 'mg/kg',
		isActive: true,
		notes: '每月一次',
		createdAt: new Date('2026-03-01'),
		updatedAt: new Date('2026-03-01')
	}
];

export const mockFeedInventory: FeedInventory[] = [
	{
		id: 'feed-1',
		name: '标准兔饲料',
		quantity: 45.5,
		unit: 'kg',
		minThreshold: 20,
		lastUpdated: new Date(),
		createdAt: new Date('2026-03-01')
	},
	{
		id: 'feed-2',
		name: '专用实验饲料',
		quantity: 12.3,
		unit: 'kg',
		minThreshold: 15,
		lastUpdated: new Date(),
		createdAt: new Date('2026-03-01')
	},
	{
		id: 'feed-3',
		name: '干草补充剂',
		quantity: 8.5,
		unit: 'kg',
		minThreshold: 5,
		lastUpdated: new Date(),
		createdAt: new Date('2026-03-01')
	}
];
