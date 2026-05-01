import { PrismaClient, TableStatus, OrderStatus, OrderItemStatus, PaymentStatus } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
	console.log('开始创建示例数据...');

	// 1. 创建档口
	const stations = await prisma.station.createManyAndReturn({
		data: [
			{ name: '热菜区', description: '炒菜、炖菜等热菜制作', color: '#ef4444', sortOrder: 1 },
			{ name: '凉菜区', description: '凉拌菜、卤味制作', color: '#22c55e', sortOrder: 2 },
			{ name: '主食区', description: '米饭、面条、馒头制作', color: '#f59e0b', sortOrder: 3 },
			{ name: '汤品区', description: '各类汤品、粥类制作', color: '#3b82f6', sortOrder: 4 },
			{ name: '饮品区', description: '饮料、酒水准备', color: '#8b5cf6', sortOrder: 5 }
		]
	});

	// 2. 创建菜品分类
	const categories = await prisma.category.createManyAndReturn({
		data: [
			{ name: '招牌热菜', description: '本店特色热菜', sortOrder: 1 },
			{ name: '家常小炒', description: '经典家常菜', sortOrder: 2 },
			{ name: '凉拌菜', description: '清爽开胃凉菜', sortOrder: 3 },
			{ name: '卤味熟食', description: '秘制卤味', sortOrder: 4 },
			{ name: '主食', description: '各类主食', sortOrder: 5 },
			{ name: '汤品', description: '营养汤品', sortOrder: 6 },
			{ name: '饮料', description: '各式饮品', sortOrder: 7 }
		]
	});

	// 3. 创建菜品
	const dishes = await prisma.dish.createManyAndReturn({
		data: [
			// 招牌热菜 - 热菜区
			{
				name: '农家土鸡炖蘑菇',
				description: '散养土鸡配野生蘑菇，慢炖3小时',
				price: 168,
				categoryId: categories[0].id,
				stationId: stations[0].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '红烧排骨',
				description: '精选肋排，秘制酱汁',
				price: 88,
				categoryId: categories[0].id,
				stationId: stations[0].id,
				isAvailable: true,
				sortOrder: 2
			},
			{
				name: '清蒸鲈鱼',
				description: '新鲜鲈鱼，肉质鲜嫩',
				price: 98,
				categoryId: categories[0].id,
				stationId: stations[0].id,
				isAvailable: true,
				sortOrder: 3
			},
			// 家常小炒 - 热菜区
			{
				name: '西红柿炒鸡蛋',
				description: '经典家常菜',
				price: 28,
				categoryId: categories[1].id,
				stationId: stations[0].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '酸辣土豆丝',
				description: '开胃下饭',
				price: 22,
				categoryId: categories[1].id,
				stationId: stations[0].id,
				isAvailable: true,
				sortOrder: 2
			},
			{
				name: '青椒炒肉丝',
				description: '鲜嫩爽口',
				price: 38,
				categoryId: categories[1].id,
				stationId: stations[0].id,
				isAvailable: true,
				sortOrder: 3
			},
			// 凉拌菜 - 凉菜区
			{
				name: '拍黄瓜',
				description: '清爽开胃',
				price: 18,
				categoryId: categories[2].id,
				stationId: stations[1].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '凉拌木耳',
				description: '健康爽口',
				price: 25,
				categoryId: categories[2].id,
				stationId: stations[1].id,
				isAvailable: true,
				sortOrder: 2
			},
			{
				name: '皮蛋豆腐',
				description: '经典凉菜',
				price: 22,
				categoryId: categories[2].id,
				stationId: stations[1].id,
				isAvailable: true,
				sortOrder: 3
			},
			// 卤味熟食 - 凉菜区
			{
				name: '卤鸭脖',
				description: '秘制卤味',
				price: 35,
				categoryId: categories[3].id,
				stationId: stations[1].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '卤牛肉',
				description: '精选牛肉',
				price: 68,
				categoryId: categories[3].id,
				stationId: stations[1].id,
				isAvailable: true,
				sortOrder: 2
			},
			// 主食 - 主食区
			{
				name: '白米饭',
				description: '东北五常大米',
				price: 3,
				categoryId: categories[4].id,
				stationId: stations[2].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '手工馒头',
				description: '现蒸现卖',
				price: 2,
				categoryId: categories[4].id,
				stationId: stations[2].id,
				isAvailable: true,
				sortOrder: 2
			},
			{
				name: '鸡蛋面',
				description: '家常面条',
				price: 18,
				categoryId: categories[4].id,
				stationId: stations[2].id,
				isAvailable: true,
				sortOrder: 3
			},
			// 汤品 - 汤品区
			{
				name: '紫菜蛋花汤',
				description: '经典汤品',
				price: 15,
				categoryId: categories[5].id,
				stationId: stations[3].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '玉米排骨汤',
				description: '营养丰富',
				price: 58,
				categoryId: categories[5].id,
				stationId: stations[3].id,
				isAvailable: true,
				sortOrder: 2
			},
			{
				name: '小米粥',
				description: '养胃小米粥',
				price: 8,
				categoryId: categories[5].id,
				stationId: stations[3].id,
				isAvailable: true,
				sortOrder: 3
			},
			// 饮料 - 饮品区
			{
				name: '鲜榨橙汁',
				description: '现榨现做',
				price: 28,
				categoryId: categories[6].id,
				stationId: stations[4].id,
				isAvailable: true,
				sortOrder: 1
			},
			{
				name: '酸梅汤',
				description: '传统配方',
				price: 12,
				categoryId: categories[6].id,
				stationId: stations[4].id,
				isAvailable: true,
				sortOrder: 2
			},
			{
				name: '矿泉水',
				description: '农夫山泉',
				price: 3,
				categoryId: categories[6].id,
				stationId: stations[4].id,
				isAvailable: true,
				sortOrder: 3
			}
		]
	});

	// 4. 创建桌台
	const tables = await prisma.table.createManyAndReturn({
		data: [
			// 大厅区域
			{ tableNumber: 'A1', capacity: 4, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '大厅' },
			{ tableNumber: 'A2', capacity: 4, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '大厅' },
			{ tableNumber: 'A3', capacity: 4, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '大厅' },
			{ tableNumber: 'A4', capacity: 6, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '大厅' },
			{ tableNumber: 'A5', capacity: 6, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '大厅' },
			// 包厢区域
			{ tableNumber: 'B1', capacity: 10, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '包厢' },
			{ tableNumber: 'B2', capacity: 10, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '包厢' },
			{ tableNumber: 'B3', capacity: 12, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '包厢' },
			// 团建区域
			{ tableNumber: 'T1', capacity: 20, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '团建区' },
			{ tableNumber: 'T2', capacity: 20, currentGuestCount: 0, status: TableStatus.AVAILABLE, area: '团建区' }
		]
	});

	// 5. 创建一些模拟订单数据
	const now = new Date();

	// 桌台 B1 有一个进行中的订单（团建场景）
	const order1 = await prisma.order.create({
		data: {
			orderNumber: 'ORD' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '0001',
			tableId: tables[5].id, // B1 桌
			status: OrderStatus.COOKING,
			paymentStatus: PaymentStatus.UNPAID,
			totalAmount: 0,
			paidAmount: 0,
			guestCount: 8,
			notes: '团建订单，有几位客人不吃辣',
			createdAt: new Date(now.getTime() - 30 * 60 * 1000) // 30分钟前
		}
	});

	// 为订单1添加菜品
	await prisma.orderItem.createMany({
		data: [
			{
				orderId: order1.id,
				dishId: dishes[0].id, // 农家土鸡炖蘑菇
				quantity: 2,
				unitPrice: 168,
				status: OrderItemStatus.COOKING,
				callNumber: 1
			},
			{
				orderId: order1.id,
				dishId: dishes[1].id, // 红烧排骨
				quantity: 2,
				unitPrice: 88,
				status: OrderItemStatus.COMPLETED,
				callNumber: 2,
				calledAt: new Date(now.getTime() - 10 * 60 * 1000)
			},
			{
				orderId: order1.id,
				dishId: dishes[3].id, // 西红柿炒鸡蛋
				quantity: 2,
				unitPrice: 28,
				status: OrderItemStatus.DELIVERED,
				callNumber: 3
			},
			{
				orderId: order1.id,
				dishId: dishes[6].id, // 拍黄瓜
				quantity: 2,
				unitPrice: 18,
				status: OrderItemStatus.DELIVERED,
				callNumber: 4
			},
			{
				orderId: order1.id,
				dishId: dishes[11].id, // 白米饭
				quantity: 8,
				unitPrice: 3,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order1.id,
				dishId: dishes[14].id, // 紫菜蛋花汤
				quantity: 2,
				unitPrice: 15,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order1.id,
				dishId: dishes[18].id, // 酸梅汤
				quantity: 8,
				unitPrice: 12,
				status: OrderItemStatus.DELIVERED,
				callNumber: 5
			}
		]
	});

	// 计算订单金额
	const order1Items = await prisma.orderItem.findMany({
		where: { orderId: order1.id },
		select: { quantity: true, unitPrice: true }
	});

	const order1Total = order1Items.reduce((sum, item) => sum + item.quantity * Number(item.unitPrice), 0);

	await prisma.order.update({
		where: { id: order1.id },
		data: { totalAmount: order1Total }
	});

	// 更新桌台状态
	await prisma.table.update({
		where: { id: tables[5].id },
		data: { status: TableStatus.COOKING, currentGuestCount: 8 }
	});

	// 桌台 A1 有一个已支付的订单
	const order2 = await prisma.order.create({
		data: {
			orderNumber: 'ORD' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '0002',
			tableId: tables[0].id, // A1 桌
			status: OrderStatus.PAID,
			paymentStatus: PaymentStatus.PAID,
			totalAmount: 168,
			paidAmount: 168,
			guestCount: 3,
			notes: '',
			createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2小时前
			completedAt: new Date(now.getTime() - 30 * 60 * 1000),
			paidAt: new Date(now.getTime() - 10 * 60 * 1000)
		}
	});

	await prisma.orderItem.createMany({
		data: [
			{
				orderId: order2.id,
				dishId: dishes[3].id, // 西红柿炒鸡蛋
				quantity: 1,
				unitPrice: 28,
				status: OrderItemStatus.DELIVERED,
				callNumber: 1
			},
			{
				orderId: order2.id,
				dishId: dishes[5].id, // 青椒炒肉丝
				quantity: 1,
				unitPrice: 38,
				status: OrderItemStatus.DELIVERED,
				callNumber: 2
			},
			{
				orderId: order2.id,
				dishId: dishes[11].id, // 白米饭
				quantity: 3,
				unitPrice: 3,
				status: OrderItemStatus.DELIVERED,
				callNumber: 3
			},
			{
				orderId: order2.id,
				dishId: dishes[14].id, // 紫菜蛋花汤
				quantity: 1,
				unitPrice: 15,
				status: OrderItemStatus.DELIVERED,
				callNumber: 4
			},
			{
				orderId: order2.id,
				dishId: dishes[17].id, // 鲜榨橙汁
				quantity: 2,
				unitPrice: 28,
				status: OrderItemStatus.DELIVERED,
				callNumber: 5
			}
		]
	});

	// 桌台 T1 有一个新创建的订单（团建场景）
	const order3 = await prisma.order.create({
		data: {
			orderNumber: 'ORD' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '0003',
			tableId: tables[8].id, // T1 桌
			status: OrderStatus.CONFIRMED,
			paymentStatus: PaymentStatus.UNPAID,
			totalAmount: 0,
			paidAmount: 0,
			guestCount: 15,
			notes: '公司团建，加急',
			createdAt: new Date(now.getTime() - 5 * 60 * 1000) // 5分钟前
		}
	});

	await prisma.orderItem.createMany({
		data: [
			{
				orderId: order3.id,
				dishId: dishes[0].id, // 农家土鸡炖蘑菇
				quantity: 3,
				unitPrice: 168,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[1].id, // 红烧排骨
				quantity: 3,
				unitPrice: 88,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[2].id, // 清蒸鲈鱼
				quantity: 2,
				unitPrice: 98,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[3].id, // 西红柿炒鸡蛋
				quantity: 3,
				unitPrice: 28,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[4].id, // 酸辣土豆丝
				quantity: 3,
				unitPrice: 22,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[6].id, // 拍黄瓜
				quantity: 4,
				unitPrice: 18,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[11].id, // 白米饭
				quantity: 15,
				unitPrice: 3,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[15].id, // 玉米排骨汤
				quantity: 2,
				unitPrice: 58,
				status: OrderItemStatus.PENDING,
				callNumber: null
			},
			{
				orderId: order3.id,
				dishId: dishes[18].id, // 酸梅汤
				quantity: 15,
				unitPrice: 12,
				status: OrderItemStatus.PENDING,
				callNumber: null
			}
		]
	});

	// 计算订单金额
	const order3Items = await prisma.orderItem.findMany({
		where: { orderId: order3.id },
		select: { quantity: true, unitPrice: true }
	});

	const order3Total = order3Items.reduce((sum, item) => sum + item.quantity * Number(item.unitPrice), 0);

	await prisma.order.update({
		where: { id: order3.id },
		data: { totalAmount: order3Total }
	});

	// 更新桌台状态
	await prisma.table.update({
		where: { id: tables[8].id },
		data: { status: TableStatus.ORDERING, currentGuestCount: 15 }
	});

	console.log('示例数据创建完成！');
	console.log('创建了:');
	console.log(`  - ${stations.length} 个档口`);
	console.log(`  - ${categories.length} 个菜品分类`);
	console.log(`  - ${dishes.length} 道菜品`);
	console.log(`  - ${tables.length} 个桌台`);
	console.log(`  - 3 个订单（包含进行中、已支付、待处理场景）`);
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
