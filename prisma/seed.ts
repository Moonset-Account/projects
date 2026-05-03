import { PrismaClient, GearStatus, RentalStatus, DamageSeverity, RepairStatus } from '@prisma/client';
import { addDays, formatISO } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
	console.log('开始填充示例数据...');
	
	await prisma.damageReport.deleteMany();
	await prisma.rentalItem.deleteMany();
	await prisma.rental.deleteMany();
	await prisma.packageItem.deleteMany();
	await prisma.gearPackage.deleteMany();
	await prisma.gearItem.deleteMany();
	await prisma.user.deleteMany();
	
	const gearItems = await prisma.gearItem.createManyAndReturn({
		data: [
			{
				name: '双人帐篷 (4人)',
				description: '适合家庭露营的大型帐篷，防雨防风，空间宽敞',
				type: '帐篷',
				pricePerDay: 80,
				deposit: 500,
				status: GearStatus.AVAILABLE,
				sku: 'TENT-001',
				condition: '良好'
			},
			{
				name: '单人睡袋',
				description: '舒适保暖的睡袋，适合春秋季使用',
				type: '睡袋',
				pricePerDay: 30,
				deposit: 200,
				status: GearStatus.AVAILABLE,
				sku: 'BAG-001',
				condition: '良好'
			},
			{
				name: '自动充气睡垫',
				description: '自动充气睡垫，舒适便携，带枕头设计',
				type: '睡垫',
				pricePerDay: 25,
				deposit: 150,
				status: GearStatus.AVAILABLE,
				sku: 'PAD-001',
				condition: '良好'
			},
			{
				name: '露营灯',
				description: '可充电LED露营灯，三档亮度调节',
				type: '照明',
				pricePerDay: 15,
				deposit: 80,
				status: GearStatus.AVAILABLE,
				sku: 'LAMP-001',
				condition: '良好'
			},
			{
				name: '户外折叠桌',
				description: '铝合金折叠桌，轻便耐用，适合露营聚餐',
				type: '家具',
				pricePerDay: 20,
				deposit: 100,
				status: GearStatus.AVAILABLE,
				sku: 'TABLE-001',
				condition: '良好'
			},
			{
				name: '折叠椅 (4把)',
				description: '舒适折叠椅，4把套装，承重100kg',
				type: '家具',
				pricePerDay: 30,
				deposit: 200,
				status: GearStatus.AVAILABLE,
				sku: 'CHAIR-001',
				condition: '良好'
			},
			{
				name: '便携烤炉',
				description: '不锈钢烤炉，折叠设计，适合户外烧烤',
				type: '厨具',
				pricePerDay: 35,
				deposit: 250,
				status: GearStatus.AVAILABLE,
				sku: 'GRILL-001',
				condition: '良好'
			},
			{
				name: '户外炊具套装',
				description: '锅碗瓢勺全套炊具，适合4-6人使用',
				type: '厨具',
				pricePerDay: 25,
				deposit: 180,
				status: GearStatus.AVAILABLE,
				sku: 'COOK-001',
				condition: '良好'
			},
			{
				name: '50L登山包',
				description: '大容量登山包，多隔层设计，背负舒适',
				type: '背包',
				pricePerDay: 20,
				deposit: 150,
				status: GearStatus.AVAILABLE,
				sku: 'BAG-002',
				condition: '良好'
			},
			{
				name: '登山杖 (双支)',
				description: '碳纤维登山杖，可调节长度，轻量化设计',
				type: '登山',
				pricePerDay: 15,
				deposit: 100,
				status: GearStatus.AVAILABLE,
				sku: 'POLE-001',
				condition: '良好'
			},
			{
				name: '头灯',
				description: '强光LED头灯，三档调节，IPX4防水',
				type: '照明',
				pricePerDay: 10,
				deposit: 50,
				status: GearStatus.AVAILABLE,
				sku: 'LAMP-002',
				condition: '良好'
			},
			{
				name: '保温箱 (30L)',
				description: '30L大容量保温箱，保冷保热两用',
				type: '配件',
				pricePerDay: 15,
				deposit: 80,
				status: GearStatus.AVAILABLE,
				sku: 'COOL-001',
				condition: '良好'
			}
		]
	});
	
	console.log(`创建了 ${gearItems.length} 件装备`);
	
	const familyPackage = await prisma.gearPackage.create({
		data: {
			name: '家庭露营套餐',
			description: '适合3-4人家庭使用的完整露营装备套餐',
			discountRate: 0.9,
			isActive: true,
			items: {
				create: [
					{ gearId: gearItems[0].id, quantity: 1 },
					{ gearId: gearItems[1].id, quantity: 4 },
					{ gearId: gearItems[2].id, quantity: 4 },
					{ gearId: gearItems[3].id, quantity: 2 },
					{ gearId: gearItems[4].id, quantity: 1 },
					{ gearId: gearItems[5].id, quantity: 1 }
				]
			}
		}
	});
	
	const couplePackage = await prisma.gearPackage.create({
		data: {
			name: '双人露营套餐',
			description: '适合情侣或双人使用的经济实惠套餐',
			discountRate: 0.88,
			isActive: true,
			items: {
				create: [
					{ gearId: gearItems[0].id, quantity: 1 },
					{ gearId: gearItems[1].id, quantity: 2 },
					{ gearId: gearItems[2].id, quantity: 2 },
					{ gearId: gearItems[3].id, quantity: 1 }
				]
			}
		}
	});
	
	const bbqPackage = await prisma.gearPackage.create({
		data: {
			name: '烧烤聚会套餐',
			description: '适合户外烧烤聚会的装备组合',
			discountRate: 0.9,
			isActive: true,
			items: {
				create: [
					{ gearId: gearItems[6].id, quantity: 1 },
					{ gearId: gearItems[7].id, quantity: 1 },
					{ gearId: gearItems[4].id, quantity: 1 },
					{ gearId: gearItems[5].id, quantity: 1 },
					{ gearId: gearItems[11].id, quantity: 1 }
				]
			}
		}
	});
	
	console.log('创建了 3 个套餐');
	
	const users = await prisma.user.createManyAndReturn({
		data: [
			{ name: '张三', phone: '13800138001', email: 'zhangsan@example.com' },
			{ name: '李四', phone: '13800138002', email: 'lisi@example.com' },
			{ name: '王五', phone: '13800138003', email: 'wangwu@example.com' }
		]
	});
	
	console.log(`创建了 ${users.length} 个用户`);
	
	const today = new Date();
	
	const rental1 = await prisma.rental.create({
		data: {
			userId: users[0].id,
			startDate: addDays(today, -2),
			endDate: addDays(today, 3),
			status: RentalStatus.ACTIVE,
			totalPrice: 580,
			totalDeposit: 1200,
			depositPaid: true,
			notes: '周末露营活动',
			items: {
				create: [
					{ gearId: gearItems[0].id, quantity: 1, pricePerDay: 80, subtotal: 400 },
					{ gearId: gearItems[1].id, quantity: 3, pricePerDay: 30, subtotal: 450 },
					{ gearId: gearItems[3].id, quantity: 2, pricePerDay: 15, subtotal: 150 }
				]
			}
		}
	});
	
	const rental2 = await prisma.rental.create({
		data: {
			userId: users[1].id,
			startDate: addDays(today, 1),
			endDate: addDays(today, 5),
			status: RentalStatus.CONFIRMED,
			totalPrice: 850,
			totalDeposit: 1500,
			depositPaid: true,
			items: {
				create: [
					{ gearId: gearItems[0].id, quantity: 1, pricePerDay: 80, subtotal: 400 },
					{ gearId: gearItems[6].id, quantity: 1, pricePerDay: 35, subtotal: 175 },
					{ gearId: gearItems[4].id, quantity: 1, pricePerDay: 20, subtotal: 100 },
					{ gearId: gearItems[5].id, quantity: 1, pricePerDay: 30, subtotal: 150 }
				]
			}
		}
	});
	
	const rental3 = await prisma.rental.create({
		data: {
			userId: users[2].id,
			startDate: addDays(today, -7),
			endDate: addDays(today, -3),
			status: RentalStatus.RETURNED,
			totalPrice: 320,
			totalDeposit: 800,
			depositPaid: true,
			items: {
				create: [
					{ gearId: gearItems[8].id, quantity: 1, pricePerDay: 20, subtotal: 80 },
					{ gearId: gearItems[9].id, quantity: 1, pricePerDay: 15, subtotal: 60 },
					{ gearId: gearItems[10].id, quantity: 2, pricePerDay: 10, subtotal: 80 }
				]
			}
		}
	});
	
	console.log(`创建了 ${[rental1, rental2, rental3].length} 个租赁订单`);
	
	await prisma.damageReport.create({
		data: {
			rentalId: rental3.id,
			gearId: gearItems[8].id,
			description: '背包底部有轻微磨损，拉链有一个拉头损坏',
			severity: DamageSeverity.MINOR,
			estimatedCost: 50,
			photos: JSON.stringify([]),
			repairStatus: RepairStatus.COMPLETED,
			notes: '已更换拉头，磨损部分加固处理'
		}
	});
	
	await prisma.damageReport.create({
		data: {
			rentalId: rental3.id,
			gearId: gearItems[9].id,
			description: '杖尖磨损严重，需要更换',
			severity: DamageSeverity.MODERATE,
			estimatedCost: 80,
			photos: JSON.stringify([]),
			repairStatus: RepairStatus.PENDING
		}
	});
	
	console.log('创建了 2 个损坏报告');
	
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
