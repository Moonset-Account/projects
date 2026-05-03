import { PrismaClient, PieceStatus, BatchStatus, NotificationType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	// Clear existing data
	await prisma.notification.deleteMany();
	await prisma.temperaturePoint.deleteMany();
	await prisma.artPiece.deleteMany();
	await prisma.batch.deleteMany();
	await prisma.kiln.deleteMany();
	await prisma.glaze.deleteMany();

	// Create Kilns
	const kiln1 = await prisma.kiln.create({
		data: {
			name: '电窑 A',
			capacity: 15,
			maxTemp: 1300,
			description: '主窑炉，适合高温釉和瓷泥'
		}
	});

	const kiln2 = await prisma.kiln.create({
		data: {
			name: '电窑 B',
			capacity: 10,
			maxTemp: 1280,
			description: '辅助窑炉，适合中温釉和陶泥'
		}
	});

	// Create Glazes
	const glaze1 = await prisma.glaze.create({
		data: {
			name: '青瓷釉',
			color: '#4CAF50',
			temperature: 1260,
			description: '传统青瓷，还原焰烧制'
		}
	});

	const glaze2 = await prisma.glaze.create({
		data: {
			name: '钧瓷釉',
			color: '#9C27B0',
			temperature: 1300,
			description: '高温钧瓷，色彩丰富'
		}
	});

	const glaze3 = await prisma.glaze.create({
		data: {
			name: '透明釉',
			color: '#FFFFFF',
			temperature: 1250,
			description: '基础透明釉，适合展示胎色'
		}
	});

	const glaze4 = await prisma.glaze.create({
		data: {
			name: '铁锈釉',
			color: '#795548',
			temperature: 1280,
			description: '金属质感，复古风格'
		}
	});

	// Create Batches
	const batch1 = await prisma.batch.create({
		data: {
			name: '2026年5月第1窑',
			kilnId: kiln1.id,
			status: BatchStatus.PENDING,
			scheduledAt: new Date('2026-05-05T09:00:00')
		}
	});

	const batch2 = await prisma.batch.create({
		data: {
			name: '2026年5月第2窑',
			kilnId: kiln2.id,
			status: BatchStatus.SCHEDULED,
			scheduledAt: new Date('2026-05-06T10:00:00')
		}
	});

	// Create Art Pieces with Temperature Points
	const piece1 = await prisma.artPiece.create({
		data: {
			title: '手工茶杯套装',
			studentName: '张三',
			description: '一套4个手工拉坯茶杯，传统器型',
			weight: 1.2,
			width: 8,
			height: 6,
			depth: 8,
			photos: [
				'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handmade%20ceramic%20teacup%20set%20with%20celadon%20glaze%20traditional%20pottery%20studio%20lighting&image_size=square_hd',
				'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=close%20up%20of%20celadon%20glaze%20ceramic%20texture%20detail%20pottery&image_size=square_hd'
			],
			riskNotes: '釉层较厚，需注意流釉风险',
			status: PieceStatus.IN_BATCH,
			targetTemp: 1260,
			glazeId: glaze1.id,
			batchId: batch1.id
		}
	});

	await prisma.temperaturePoint.createMany({
		data: [
			{ artPieceId: piece1.id, timeMinutes: 0, temperature: 20, description: '室温' },
			{ artPieceId: piece1.id, timeMinutes: 120, temperature: 600, description: '预热阶段' },
			{ artPieceId: piece1.id, timeMinutes: 240, temperature: 1000, description: '氧化阶段' },
			{ artPieceId: piece1.id, timeMinutes: 360, temperature: 1260, description: '保温阶段' },
			{ artPieceId: piece1.id, timeMinutes: 420, temperature: 1260, description: '保温结束' }
		]
	});

	const piece2 = await prisma.artPiece.create({
		data: {
			title: '陶瓷花瓶',
			studentName: '李四',
			description: '拉坯成型，长颈瓶造型优美',
			weight: 2.5,
			width: 15,
			height: 30,
			depth: 15,
			photos: [
				'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20ceramic%20vase%20with%20jun%20glaze%20purple%20blue%20colors%20pottery%20studio&image_size=square_hd'
			],
			riskNotes: '大件作品，需注意受热均匀',
			status: PieceStatus.IN_BATCH,
			targetTemp: 1300,
			glazeId: glaze2.id,
			batchId: batch1.id
		}
	});

	await prisma.temperaturePoint.createMany({
		data: [
			{ artPieceId: piece2.id, timeMinutes: 0, temperature: 20, description: '室温' },
			{ artPieceId: piece2.id, timeMinutes: 150, temperature: 600, description: '预热阶段' },
			{ artPieceId: piece2.id, timeMinutes: 300, temperature: 1000, description: '氧化阶段' },
			{ artPieceId: piece2.id, timeMinutes: 450, temperature: 1300, description: '保温阶段' },
			{ artPieceId: piece2.id, timeMinutes: 520, temperature: 1300, description: '保温结束' }
		]
	});

	const piece3 = await prisma.artPiece.create({
		data: {
			title: '陶瓷餐具套装',
			studentName: '王五',
			description: '盘子、碗、勺子一套',
			weight: 3.0,
			width: 20,
			height: 8,
			depth: 20,
			photos: [
				'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ceramic%20dinnerware%20set%20with%20clear%20glaze%20minimalist%20design%20pottery&image_size=square_hd'
			],
			status: PieceStatus.PENDING,
			targetTemp: 1250,
			glazeId: glaze3.id
		}
	});

	await prisma.temperaturePoint.createMany({
		data: [
			{ artPieceId: piece3.id, timeMinutes: 0, temperature: 20, description: '室温' },
			{ artPieceId: piece3.id, timeMinutes: 100, temperature: 600, description: '预热阶段' },
			{ artPieceId: piece3.id, timeMinutes: 200, temperature: 1000, description: '氧化阶段' },
			{ artPieceId: piece3.id, timeMinutes: 300, temperature: 1250, description: '保温阶段' },
			{ artPieceId: piece3.id, timeMinutes: 360, temperature: 1250, description: '保温结束' }
		]
	});

	const piece4 = await prisma.artPiece.create({
		data: {
			title: '手工茶壶',
			studentName: '赵六',
			description: '手工捏制，配有壶盖和把手',
			weight: 1.8,
			width: 12,
			height: 15,
			depth: 18,
			photos: [
				'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handmade%20ceramic%20teapot%20with%20rust%20iron%20glaze%20artisanal%20pottery%20studio&image_size=square_hd'
			],
			riskNotes: '壶嘴和把手连接处需注意',
			status: PieceStatus.PENDING,
			targetTemp: 1280,
			glazeId: glaze4.id
		}
	});

	await prisma.temperaturePoint.createMany({
		data: [
			{ artPieceId: piece4.id, timeMinutes: 0, temperature: 20, description: '室温' },
			{ artPieceId: piece4.id, timeMinutes: 110, temperature: 600, description: '预热阶段' },
			{ artPieceId: piece4.id, timeMinutes: 220, temperature: 1000, description: '氧化阶段' },
			{ artPieceId: piece4.id, timeMinutes: 330, temperature: 1280, description: '保温阶段' },
			{ artPieceId: piece4.id, timeMinutes: 390, temperature: 1280, description: '保温结束' }
		]
	});

	// Create Notifications
	await prisma.notification.create({
		data: {
			type: NotificationType.BATCH_SCHEDULED,
			recipient: '张三',
			message: '您的作品《手工茶杯套装》已安排在2026年5月5日第1窑',
			sentAt: new Date(),
			batchId: batch1.id,
			artPieceId: piece1.id
		}
	});

	await prisma.notification.create({
		data: {
			type: NotificationType.BATCH_SCHEDULED,
			recipient: '李四',
			message: '您的作品《陶瓷花瓶》已安排在2026年5月5日第1窑',
			sentAt: new Date(),
			batchId: batch1.id,
			artPieceId: piece2.id
		}
	});

	console.log('Seed data created successfully!');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
