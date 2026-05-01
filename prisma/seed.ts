import { PrismaClient, type ProductSpec, type Order } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	console.log('开始填充示例数据...');

	await prisma.order.deleteMany({});
	await prisma.productSpec.deleteMany({});

	const specData = [
		{ name: '红富士苹果(大果)', pricePerKg: 8.5, unit: 'kg', sortOrder: 1 },
		{ name: '红富士苹果(中果)', pricePerKg: 6.0, unit: 'kg', sortOrder: 2 },
		{ name: '水晶梨', pricePerKg: 5.5, unit: 'kg', sortOrder: 3 },
		{ name: '黄金梨', pricePerKg: 7.0, unit: 'kg', sortOrder: 4 },
		{ name: '有机番茄', pricePerKg: 12.0, unit: 'kg', sortOrder: 5 }
	];

	const createdSpecs: ProductSpec[] = [];
	for (const spec of specData) {
		const created = await prisma.productSpec.create({ data: spec });
		createdSpecs.push(created);
	}

	console.log(`创建了 ${createdSpecs.length} 个产品规格`);

	const today = new Date();
	const yesterday = new Date(today);
	yesterday.setDate(yesterday.getDate() - 1);

	const orders: Omit<Order, 'id' | 'updatedAt'>[] = [];

	for (let i = 1; i <= 15; i++) {
		const specIndex = i % createdSpecs.length;
		const spec = createdSpecs[specIndex];
		const weight = parseFloat((2 + Math.random() * 15).toFixed(3));
		const price = parseFloat((weight * spec.pricePerKg).toFixed(2));

		orders.push({
			specId: spec.id,
			weight: weight,
			price: price,
			boxNumber: i,
			status: 'completed',
			createdAt: new Date(today.getTime() - Math.random() * 8 * 60 * 60 * 1000),
			isException: false,
			printedAt: null,
			notes: null
		});
	}

	for (let i = 1; i <= 8; i++) {
		const specIndex = i % createdSpecs.length;
		const spec = createdSpecs[specIndex];
		const weight = parseFloat((2 + Math.random() * 15).toFixed(3));
		const price = parseFloat((weight * spec.pricePerKg).toFixed(2));

		orders.push({
			specId: spec.id,
			weight: weight,
			price: price,
			boxNumber: i,
			status: 'completed',
			createdAt: new Date(yesterday.getTime() - Math.random() * 8 * 60 * 60 * 1000),
			isException: false,
			printedAt: null,
			notes: null
		});
	}

	orders[3].isException = true;
	orders[3].notes = '重量异常，需要复核';

	orders[10].isException = true;
	orders[10].notes = '价格计算异常';

	for (const order of orders) {
		await prisma.order.create({
			data: order
		});
	}

	console.log(`创建了 ${orders.length} 个订单记录`);
	console.log('示例数据填充完成！');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
