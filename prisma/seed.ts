import { PrismaClient, MembershipStatus, OrderStatus, StationStatus } from '@prisma/client';
import dayjs from 'dayjs';

const prisma = new PrismaClient();

async function main() {
	// 清空现有数据
	await prisma.order.deleteMany();
	await prisma.station.deleteMany();
	await prisma.serviceItem.deleteMany();
	await prisma.membershipCard.deleteMany();

	// 创建服务项目
	const serviceItems = await prisma.serviceItem.createManyAndReturn({
		data: [
			{
				name: '普洗',
				description: '基础外观清洗，包括车身冲洗、泡沫清洁、擦干',
				duration: 15,
				price: 30
			},
			{
				name: '精洗',
				description: '精细清洗，包括外观+内饰清洁、轮胎上光',
				duration: 30,
				price: 68
			},
			{
				name: '打蜡',
				description: '车身打蜡保护，增亮防污',
				duration: 45,
				price: 128
			},
			{
				name: '内饰深度清洁',
				description: '内饰深度清洁、消毒除味',
				duration: 60,
				price: 198
			}
		]
	});

	console.log('Created service items:', serviceItems.length);

	// 创建工位
	const stations = await prisma.station.createManyAndReturn({
		data: [
			{ name: '1号工位', status: StationStatus.AVAILABLE },
			{ name: '2号工位', status: StationStatus.AVAILABLE },
			{ name: '3号工位', status: StationStatus.AVAILABLE },
			{ name: '4号工位', status: StationStatus.AVAILABLE },
			{ name: '5号工位', status: StationStatus.MAINTENANCE }
		]
	});

	console.log('Created stations:', stations.length);

	// 创建月卡
	const membershipCards = await prisma.membershipCard.createManyAndReturn({
		data: [
			{
				cardNumber: 'MC20240001',
				plateNumber: '京A12345',
				ownerName: '张三',
				phone: '13800138001',
				totalTimes: 10,
				usedTimes: 3,
				status: MembershipStatus.ACTIVE,
				validFrom: dayjs().subtract(3, 'month').toDate(),
				validTo: dayjs().add(9, 'month').toDate()
			},
			{
				cardNumber: 'MC20240002',
				plateNumber: '京B67890',
				ownerName: '李四',
				phone: '13800138002',
				totalTimes: 20,
				usedTimes: 8,
				status: MembershipStatus.ACTIVE,
				validFrom: dayjs().subtract(1, 'month').toDate(),
				validTo: dayjs().add(11, 'month').toDate()
			},
			{
				cardNumber: 'MC20240003',
				plateNumber: '京C11111',
				ownerName: '王五',
				phone: '13800138003',
				totalTimes: 10,
				usedTimes: 10,
				status: MembershipStatus.EXPIRED,
				validFrom: dayjs().subtract(12, 'month').toDate(),
				validTo: dayjs().subtract(1, 'month').toDate()
			},
			{
				cardNumber: 'MC20240004',
				plateNumber: '京D22222',
				ownerName: '赵六',
				phone: '13800138004',
				totalTimes: 15,
				usedTimes: 5,
				status: MembershipStatus.SUSPENDED,
				validFrom: dayjs().subtract(6, 'month').toDate(),
				validTo: dayjs().add(6, 'month').toDate()
			}
		]
	});

	console.log('Created membership cards:', membershipCards.length);

	// 创建示例订单
	const now = dayjs();
	const ordersData = [
		// 正在进行的订单
		{
			orderNumber: 'ORD' + now.format('YYYYMMDD') + '001',
			plateNumber: '京A12345',
			ownerName: '张三',
			phone: '13800138001',
			serviceItemId: serviceItems[1].id, // 精洗
			stationId: stations[0].id, // 1号工位
			status: OrderStatus.IN_PROGRESS,
			estimatedStart: now.subtract(20, 'minute').toDate(),
			estimatedEnd: now.add(10, 'minute').toDate(),
			actualStart: now.subtract(20, 'minute').toDate(),
			membershipCardId: membershipCards[0].id
		},
		{
			orderNumber: 'ORD' + now.format('YYYYMMDD') + '002',
			plateNumber: '京B67890',
			ownerName: '李四',
			phone: '13800138002',
			serviceItemId: serviceItems[0].id, // 普洗
			stationId: stations[1].id, // 2号工位
			status: OrderStatus.IN_PROGRESS,
			estimatedStart: now.subtract(10, 'minute').toDate(),
			estimatedEnd: now.add(5, 'minute').toDate(),
			actualStart: now.subtract(10, 'minute').toDate(),
			membershipCardId: membershipCards[1].id
		},
		// 排队中的订单
		{
			orderNumber: 'ORD' + now.format('YYYYMMDD') + '003',
			plateNumber: '京E33333',
			ownerName: '陈七',
			phone: '13800138005',
			serviceItemId: serviceItems[2].id, // 打蜡
			status: OrderStatus.PENDING,
			queuePosition: 1,
			estimatedStart: now.add(15, 'minute').toDate(),
			estimatedEnd: now.add(60, 'minute').toDate()
		},
		{
			orderNumber: 'ORD' + now.format('YYYYMMDD') + '004',
			plateNumber: '京F44444',
			ownerName: '周八',
			phone: '13800138006',
			serviceItemId: serviceItems[1].id, // 精洗
			status: OrderStatus.PENDING,
			queuePosition: 2,
			estimatedStart: now.add(45, 'minute').toDate(),
			estimatedEnd: now.add(75, 'minute').toDate()
		},
		{
			orderNumber: 'ORD' + now.format('YYYYMMDD') + '005',
			plateNumber: '京G55555',
			ownerName: '吴九',
			phone: '13800138007',
			serviceItemId: serviceItems[0].id, // 普洗
			status: OrderStatus.PENDING,
			queuePosition: 3,
			estimatedStart: now.add(75, 'minute').toDate(),
			estimatedEnd: now.add(90, 'minute').toDate()
		},
		// 已完成的订单
		{
			orderNumber: 'ORD' + now.subtract(1, 'day').format('YYYYMMDD') + '001',
			plateNumber: '京H66666',
			ownerName: '郑十',
			phone: '13800138008',
			serviceItemId: serviceItems[0].id, // 普洗
			status: OrderStatus.COMPLETED,
			actualStart: now.subtract(1, 'day').subtract(30, 'minute').toDate(),
			actualEnd: now.subtract(1, 'day').subtract(15, 'minute').toDate()
		}
	];

	for (const orderData of ordersData) {
		await prisma.order.create({
			data: orderData
		});
	}

	console.log('Created orders:', ordersData.length);

	// 更新占用工位的状态
	await prisma.station.update({
		where: { id: stations[0].id },
		data: { status: StationStatus.OCCUPIED }
	});

	await prisma.station.update({
		where: { id: stations[1].id },
		data: { status: StationStatus.OCCUPIED }
	});

	console.log('Updated station statuses');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
