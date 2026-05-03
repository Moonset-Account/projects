import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
	await prisma.damageRecord.deleteMany();
	await prisma.repairRecord.deleteMany();
	await prisma.equipmentLoan.deleteMany();
	await prisma.booking.deleteMany();
	await prisma.equipment.deleteMany();
	await prisma.band.deleteMany();
	await prisma.room.deleteMany();

	const room1 = await prisma.room.create({
		data: {
			name: '主排练室 A',
			capacity: 8,
			hourlyRate: 150,
			equipment: JSON.stringify(['专业鼓组', '贝斯音箱', '吉他音箱 x2', '调音台', '麦克风 x4']),
			description: '大型专业排练室，配备全套设备',
			isAvailable: true
		}
	});

	const room2 = await prisma.room.create({
		data: {
			name: '主排练室 B',
			capacity: 6,
			hourlyRate: 120,
			equipment: JSON.stringify(['鼓组', '贝斯音箱', '吉他音箱', '小型调音台', '麦克风 x3']),
			description: '中型排练室，适合中小型乐队',
			isAvailable: true
		}
	});

	const room3 = await prisma.room.create({
		data: {
			name: '小排练室 C',
			capacity: 3,
			hourlyRate: 60,
			equipment: JSON.stringify(['小型吉他音箱', '麦克风', '耳机接口']),
			description: '小型练习室，适合个人或双人练习',
			isAvailable: true
		}
	});

	const band1 = await prisma.band.create({
		data: {
			name: '午夜摇滚乐队',
			members: JSON.stringify(['张三（主唱/吉他）', '李四（贝斯）', '王五（鼓手）', '赵六（键盘）']),
			contactName: '张三',
			contactPhone: '13800138001',
			email: 'midnight@band.com',
			depositPaid: 2000,
			notes: '常客乐队，通常周末预订'
		}
	});

	const band2 = await prisma.band.create({
		data: {
			name: '回声乐队',
			members: JSON.stringify(['陈七（主唱）', '刘八（吉他）', '周九（鼓手）']),
			contactName: '陈七',
			contactPhone: '13800138002',
			email: 'echo@band.com',
			depositPaid: 1000,
			notes: '新乐队，正在练习原创作品'
		}
	});

	const band3 = await prisma.band.create({
		data: {
			name: '爵士三重奏',
			members: JSON.stringify(['吴十（钢琴）', '郑十一（贝斯）', '王十二（鼓）']),
			contactName: '吴十',
			contactPhone: '13800138003',
			email: 'jazz@trio.com',
			depositPaid: 1500,
			notes: '爵士乐队，偏好下午时段'
		}
	});

	const equipment1 = await prisma.equipment.create({
		data: {
			name: 'Fender Stratocaster 吉他',
			type: 'GUITAR',
			brand: 'Fender',
			model: 'Stratocaster',
			serialNumber: 'SN12345678',
			purchaseDate: new Date('2023-01-15'),
			purchasePrice: 8500,
			status: 'AVAILABLE',
			condition: '良好',
			location: '设备架 A',
			notes: '美产，状态极佳'
		}
	});

	const equipment2 = await prisma.equipment.create({
		data: {
			name: 'Gibson Les Paul 吉他',
			type: 'GUITAR',
			brand: 'Gibson',
			model: 'Les Paul Traditional',
			serialNumber: 'SN87654321',
			purchaseDate: new Date('2022-06-20'),
			purchasePrice: 12000,
			status: 'IN_USE',
			condition: '有轻微划痕',
			location: '设备架 A',
			notes: '2022 年产，经典型号'
		}
	});

	const equipment3 = await prisma.equipment.create({
		data: {
			name: 'Music Man StingRay 贝斯',
			type: 'BASS',
			brand: 'Music Man',
			model: 'StingRay 5',
			serialNumber: 'SN55555555',
			purchaseDate: new Date('2023-03-10'),
			purchasePrice: 9800,
			status: 'AVAILABLE',
			condition: '完美',
			location: '设备架 B',
			notes: '五弦贝斯，主动拾音器'
		}
	});

	const equipment4 = await prisma.equipment.create({
		data: {
			name: 'Yamaha Stage Custom 鼓组',
			type: 'DRUM',
			brand: 'Yamaha',
			model: 'Stage Custom Birch',
			serialNumber: 'SN99999999',
			purchaseDate: new Date('2021-11-05'),
			purchasePrice: 15000,
			status: 'AVAILABLE',
			condition: '良好',
			location: '主排练室 A',
			notes: '专业级鼓组，配全套镲片'
		}
	});

	const equipment5 = await prisma.equipment.create({
		data: {
			name: 'Marshall JCM800 音箱',
			type: 'AMPLIFIER',
			brand: 'Marshall',
			model: 'JCM800 2203',
			serialNumber: 'SN77777777',
			purchaseDate: new Date('2022-08-15'),
			purchasePrice: 6500,
			status: 'MAINTENANCE',
			condition: '需要检修',
			location: '维修间',
			notes: '输出有杂音，待检修'
		}
	});

	const equipment6 = await prisma.equipment.create({
		data: {
			name: 'Roland RD-2000 键盘',
			type: 'KEYBOARD',
			brand: 'Roland',
			model: 'RD-2000',
			serialNumber: 'SN33333333',
			purchaseDate: new Date('2023-07-20'),
			purchasePrice: 18000,
			status: 'AVAILABLE',
			condition: '完美',
			location: '设备架 C',
			notes: '顶级舞台键盘'
		}
	});

	const equipment7 = await prisma.equipment.create({
		data: {
			name: 'Shure SM58 麦克风',
			type: 'MICROPHONE',
			brand: 'Shure',
			model: 'SM58',
			serialNumber: 'SN11111111',
			purchaseDate: new Date('2023-02-01'),
			purchasePrice: 800,
			status: 'DAMAGED',
			condition: '网罩凹陷',
			location: '维修间',
			notes: '网罩有凹陷，但功能正常'
		}
	});

	const today = new Date();
	const tomorrow = new Date(today);
	tomorrow.setDate(tomorrow.getDate() + 1);
	const dayAfter = new Date(today);
	dayAfter.setDate(dayAfter.getDate() + 2);

	const booking1Start = new Date(tomorrow);
	booking1Start.setHours(14, 0, 0, 0);
	const booking1End = new Date(tomorrow);
	booking1End.setHours(17, 0, 0, 0);

	await prisma.booking.create({
		data: {
			roomId: room1.id,
			bandId: band1.id,
			startTime: booking1Start,
			endTime: booking1End,
			totalCost: 450,
			depositUsed: 0,
			status: 'CONFIRMED',
			notes: '常规周末排练'
		}
	});

	const booking2Start = new Date(tomorrow);
	booking2Start.setHours(19, 0, 0, 0);
	const booking2End = new Date(tomorrow);
	booking2End.setHours(22, 0, 0, 0);

	await prisma.booking.create({
		data: {
			roomId: room2.id,
			bandId: band2.id,
			startTime: booking2Start,
			endTime: booking2End,
			totalCost: 360,
			depositUsed: 0,
			status: 'PENDING',
			notes: '新歌曲排练'
		}
	});

	const booking3Start = new Date(dayAfter);
	booking3Start.setHours(10, 0, 0, 0);
	const booking3End = new Date(dayAfter);
	booking3End.setHours(13, 0, 0, 0);

	await prisma.booking.create({
		data: {
			roomId: room1.id,
			bandId: band3.id,
			startTime: booking3Start,
			endTime: booking3End,
			totalCost: 450,
			depositUsed: 100,
			status: 'CONFIRMED',
			notes: '使用部分押金抵扣'
		}
	});

	const loan1 = await prisma.equipmentLoan.create({
		data: {
			equipmentId: equipment2.id,
			bandId: band1.id,
			checkoutTime: new Date(today),
			expectedReturn: new Date(tomorrow),
			checkoutCondition: '良好，有轻微划痕',
			status: 'CHECKED_OUT',
			notes: '预订明天排练使用'
		}
	});

	await prisma.repairRecord.create({
		data: {
			equipmentId: equipment5.id,
			reportedDate: new Date(today),
			issueDescription: '输出有杂音，音量旋钮有电流声',
			repairCost: 300,
			status: 'IN_PROGRESS',
			photos: JSON.stringify([]),
			notes: '预计明天可以修好'
		}
	});

	await prisma.repairRecord.create({
		data: {
			equipmentId: equipment7.id,
			reportedDate: new Date(today),
			issueDescription: '网罩凹陷，影响外观但功能正常',
			repairCost: 50,
			status: 'PENDING',
			photos: JSON.stringify([]),
			notes: '可考虑更换网罩或继续使用'
		}
	});

	await prisma.damageRecord.create({
		data: {
			loanId: loan1.id,
			description: '借出时已有轻微划痕，归还时发现新增一处磕碰',
			photos: JSON.stringify([]),
			estimatedCost: 200,
			responsibility: '午夜摇滚乐队',
			status: 'REPORTED',
			notes: '需要进一步评估维修费用'
		}
	});

	console.log('Database seeded successfully!');
	console.log('Created:');
	console.log('- 3 Rooms');
	console.log('- 3 Bands');
	console.log('- 7 Equipment');
	console.log('- 3 Bookings');
	console.log('- 1 Equipment Loan');
	console.log('- 2 Repair Records');
	console.log('- 1 Damage Record');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
