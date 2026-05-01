import { PrismaClient } from '../node_modules/.prisma/client/client';

const prisma = new PrismaClient();

async function main() {
	console.log('Seeding database...');

	await prisma.weightRecord.deleteMany();
	await prisma.rabbit.deleteMany();
	await prisma.medication.deleteMany();
	await prisma.feedInventory.deleteMany();

	const rabbits = await prisma.rabbit.createManyAndReturn({
		data: [
			{
				name: '小白兔 A1',
				identifier: 'A-001',
				breed: '新西兰白兔',
				gender: '公',
				birthDate: new Date('2026-01-15'),
				groupName: '实验组 A',
				status: 'active',
				notes: '健康状况良好'
			},
			{
				name: '小白兔 A2',
				identifier: 'A-002',
				breed: '新西兰白兔',
				gender: '母',
				birthDate: new Date('2026-01-16'),
				groupName: '实验组 A',
				status: 'active',
				notes: '健康状况良好'
			},
			{
				name: '小白兔 B1',
				identifier: 'B-001',
				breed: '新西兰白兔',
				gender: '公',
				birthDate: new Date('2026-01-10'),
				groupName: '对照组 B',
				status: 'active',
				notes: '健康状况良好'
			},
			{
				name: '小白兔 B2',
				identifier: 'B-002',
				breed: '新西兰白兔',
				gender: '母',
				birthDate: new Date('2026-01-12'),
				groupName: '对照组 B',
				status: 'active',
				notes: '健康状况良好'
			},
			{
				name: '小白兔 C1',
				identifier: 'C-001',
				breed: '日本大耳白兔',
				gender: '公',
				birthDate: new Date('2025-12-20'),
				groupName: '实验组 C',
				status: 'active',
				notes: '健康状况良好'
			}
		]
	});

	console.log(`Created ${rabbits.length} rabbits`);

	const today = new Date();
	const weightRecords: {
		rabbitId: string;
		weight: number;
		recordDate: Date;
		isAbnormal: boolean;
		abnormalReason?: string;
		notes?: string;
	}[] = [];

	const baseWeights: Record<string, number> = {
		'A-001': 2000,
		'A-002': 1900,
		'B-001': 2100,
		'B-002': 1850,
		'C-001': 2200
	};

	const growthRates: Record<string, number> = {
		'A-001': 15,
		'A-002': 12,
		'B-001': 10,
		'B-002': 8,
		'C-001': 20
	};

	for (const rabbit of rabbits) {
		const baseWeight = baseWeights[rabbit.identifier] || 2000;
		const growthRate = growthRates[rabbit.identifier] || 10;

		for (let i = 29; i >= 0; i--) {
			const recordDate = new Date(today);
			recordDate.setDate(recordDate.getDate() - i);

			const daysSinceStart = 30 - i;
			const baseGrowth = daysSinceStart * growthRate;
			const variation = (Math.random() - 0.5) * 50;
			let weight = baseWeight + baseGrowth + variation;

			let isAbnormal = false;
			let abnormalReason: string | undefined;

			if (i === 15 && rabbit.identifier === 'A-001') {
				weight = baseWeight + (daysSinceStart * growthRate) - 150;
				isAbnormal = true;
				abnormalReason = '体重异常下降，可能与喂食减少有关';
			}

			if (i === 5 && rabbit.identifier === 'B-002') {
				weight = baseWeight + (daysSinceStart * growthRate) + 200;
				isAbnormal = true;
				abnormalReason = '体重异常增长，需要关注是否水肿';
			}

			weightRecords.push({
				rabbitId: rabbit.id,
				weight: Math.round(weight),
				recordDate,
				isAbnormal,
				abnormalReason,
				notes: isAbnormal ? abnormalReason : undefined
			});
		}
	}

	await prisma.weightRecord.createMany({
		data: weightRecords
	});

	console.log(`Created ${weightRecords.length} weight records`);

	const medications = await prisma.medication.createManyAndReturn({
		data: [
			{
				name: '抗生素 A',
				dosagePerKg: 10,
				unit: 'mg/kg',
				isActive: true,
				notes: '每日一次，连续7天'
			},
			{
				name: '维生素 B 复合物',
				dosagePerKg: 5,
				unit: 'mg/kg',
				isActive: true,
				notes: '每日一次'
			},
			{
				name: '驱虫药',
				dosagePerKg: 2,
				unit: 'mg/kg',
				isActive: true,
				notes: '每月一次'
			}
		]
	});

	console.log(`Created ${medications.length} medications`);

	const feedInventories = await prisma.feedInventory.createManyAndReturn({
		data: [
			{
				name: '标准兔饲料',
				quantity: 45.5,
				unit: 'kg',
				minThreshold: 20,
				lastUpdated: today
			},
			{
				name: '专用实验饲料',
				quantity: 12.3,
				unit: 'kg',
				minThreshold: 15,
				lastUpdated: today
			},
			{
				name: '干草补充剂',
				quantity: 8.5,
				unit: 'kg',
				minThreshold: 5,
				lastUpdated: today
			}
		]
	});

	console.log(`Created ${feedInventories.length} feed inventory items`);

	console.log('Seeding completed successfully!');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
