import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CategoryType = {
  PAPER: 'PAPER',
  PLASTIC: 'PLASTIC',
  METAL: 'METAL',
  GLASS: 'GLASS',
  ELECTRONICS: 'ELECTRONICS',
  TEXTILES: 'TEXTILES',
  ORGANIC: 'ORGANIC',
  HAZARDOUS: 'HAZARDOUS',
} as const;

const OrderStatus = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

async function main() {
  console.log('开始填充数据库...');

  await prisma.category.deleteMany({});
  await prisma.exchangeItem.deleteMany({});
  await prisma.timeSlot.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.address.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.pointsHistory.deleteMany({});
  await prisma.exchangeRecord.deleteMany({});

  const categories = [
    {
      type: CategoryType.PAPER,
      name: '废纸',
      description: '旧报纸、书本、纸箱等',
      icon: '📄',
      pointsPerKg: 0.5,
      color: '#F59E0B',
    },
    {
      type: CategoryType.PLASTIC,
      name: '塑料',
      description: '塑料瓶、塑料盒等可回收塑料',
      icon: '🥤',
      pointsPerKg: 1.0,
      color: '#3B82F6',
    },
    {
      type: CategoryType.METAL,
      name: '金属',
      description: '易拉罐、金属罐头、金属器具等',
      icon: '🥫',
      pointsPerKg: 1.5,
      color: '#6B7280',
    },
    {
      type: CategoryType.GLASS,
      name: '玻璃',
      description: '玻璃瓶、玻璃罐等',
      icon: '🍾',
      pointsPerKg: 0.8,
      color: '#8B5CF6',
    },
    {
      type: CategoryType.ELECTRONICS,
      name: '电子产品',
      description: '旧手机、电池、充电器等',
      icon: '📱',
      pointsPerKg: 2.0,
      color: '#EC4899',
    },
    {
      type: CategoryType.TEXTILES,
      name: '纺织品',
      description: '旧衣物、布料等',
      icon: '👕',
      pointsPerKg: 0.6,
      color: '#14B8A6',
    },
    {
      type: CategoryType.ORGANIC,
      name: '厨余垃圾',
      description: '剩菜剩饭、果皮等',
      icon: '🍎',
      pointsPerKg: 0.3,
      color: '#10B981',
    },
    {
      type: CategoryType.HAZARDOUS,
      name: '有害垃圾',
      description: '灯管、药品、油漆等',
      icon: '⚠️',
      pointsPerKg: 3.0,
      color: '#EF4444',
    },
  ];

  for (const category of categories) {
    await prisma.category.create({
      data: category,
    });
  }
  console.log('✓ 回收品类已创建');

  const users = [
    {
      name: '张三',
      phone: '13800138001',
      role: 'RESIDENT',
    },
    {
      name: '李四',
      phone: '13800138002',
      role: 'RESIDENT',
    },
    {
      name: '王回收',
      phone: '13900139001',
      role: 'COLLECTOR',
    },
    {
      name: '赵回收',
      phone: '13900139002',
      role: 'COLLECTOR',
    },
  ];

  const createdUsers: any[] = [];
  for (const user of users) {
    const createdUser = await prisma.user.create({
      data: user,
    });
    createdUsers.push(createdUser);
  }
  console.log('✓ 用户已创建');

  const addresses = [
    {
      userId: createdUsers[0].id,
      isDefault: true,
      building: '1号楼',
      unit: 'A单元',
      roomNumber: '101室',
      contactName: '张三',
      contactPhone: '13800138001',
    },
    {
      userId: createdUsers[1].id,
      isDefault: true,
      building: '2号楼',
      unit: 'B单元',
      roomNumber: '302室',
      contactName: '李四',
      contactPhone: '13800138002',
    },
  ];

  const createdAddresses: any[] = [];
  for (const address of addresses) {
    const createdAddress = await prisma.address.create({
      data: address,
    });
    createdAddresses.push(createdAddress);
  }
  console.log('✓ 地址已创建');

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const timeSlots = [
    { date: today, startTime: '09:00', endTime: '10:00', maxOrders: 5, currentOrders: 2, isAvailable: true },
    { date: today, startTime: '10:00', endTime: '11:00', maxOrders: 5, currentOrders: 0, isAvailable: true },
    { date: today, startTime: '14:00', endTime: '15:00', maxOrders: 5, currentOrders: 3, isAvailable: true },
    { date: today, startTime: '15:00', endTime: '16:00', maxOrders: 5, currentOrders: 5, isAvailable: false },
    { date: tomorrow, startTime: '09:00', endTime: '10:00', maxOrders: 5, currentOrders: 0, isAvailable: true },
    { date: tomorrow, startTime: '10:00', endTime: '11:00', maxOrders: 5, currentOrders: 1, isAvailable: true },
    { date: tomorrow, startTime: '14:00', endTime: '15:00', maxOrders: 5, currentOrders: 0, isAvailable: true },
    { date: dayAfter, startTime: '09:00', endTime: '10:00', maxOrders: 5, currentOrders: 0, isAvailable: true },
    { date: dayAfter, startTime: '10:00', endTime: '11:00', maxOrders: 5, currentOrders: 0, isAvailable: true },
  ];

  const createdTimeSlots: any[] = [];
  for (const slot of timeSlots) {
    const createdSlot = await prisma.timeSlot.create({
      data: slot,
    });
    createdTimeSlots.push(createdSlot);
  }
  console.log('✓ 时间段已创建');

  const categoriesFromDb = await prisma.category.findMany();

  const orders = [
    {
      orderNumber: 'ORD' + Date.now().toString().slice(-8) + '001',
      userId: createdUsers[0].id,
      addressId: createdAddresses[0].id,
      timeSlotId: createdTimeSlots[0].id,
      status: OrderStatus.PENDING,
      scheduledDate: today,
      notes: '门口有纸箱',
    },
    {
      orderNumber: 'ORD' + Date.now().toString().slice(-8) + '002',
      userId: createdUsers[1].id,
      addressId: createdAddresses[1].id,
      timeSlotId: createdTimeSlots[0].id,
      status: OrderStatus.ASSIGNED,
      scheduledDate: today,
      assignedTo: createdUsers[2].id,
      notes: '',
    },
    {
      orderNumber: 'ORD' + Date.now().toString().slice(-8) + '003',
      userId: createdUsers[0].id,
      addressId: createdAddresses[0].id,
      timeSlotId: createdTimeSlots[2].id,
      status: OrderStatus.IN_PROGRESS,
      scheduledDate: today,
      assignedTo: createdUsers[2].id,
      notes: '需要大袋子',
    },
    {
      orderNumber: 'ORD' + Date.now().toString().slice(-8) + '004',
      userId: createdUsers[1].id,
      addressId: createdAddresses[1].id,
      timeSlotId: createdTimeSlots[1].id,
      status: OrderStatus.COMPLETED,
      scheduledDate: today,
      assignedTo: createdUsers[3].id,
      totalWeight: 5.5,
      totalPoints: 3.25,
      completedAt: new Date(),
      notes: '',
    },
  ];

  const createdOrders: any[] = [];
  for (const order of orders) {
    const createdOrder = await prisma.order.create({
      data: order,
    });
    createdOrders.push(createdOrder);
  }
  console.log('✓ 订单已创建');

  await prisma.orderItem.createMany({
    data: [
      {
        orderId: createdOrders[0].id,
        categoryId: categoriesFromDb[0].id,
        weight: 3.0,
        estimatedPoints: 1.5,
      },
      {
        orderId: createdOrders[0].id,
        categoryId: categoriesFromDb[1].id,
        weight: 2.0,
        estimatedPoints: 2.0,
      },
      {
        orderId: createdOrders[1].id,
        categoryId: categoriesFromDb[2].id,
        weight: 1.5,
        estimatedPoints: 2.25,
      },
      {
        orderId: createdOrders[2].id,
        categoryId: categoriesFromDb[4].id,
        weight: 0.5,
        estimatedPoints: 1.0,
      },
      {
        orderId: createdOrders[3].id,
        categoryId: categoriesFromDb[0].id,
        weight: 5.5,
        estimatedPoints: 2.75,
      },
    ],
  });
  console.log('✓ 订单明细已创建');

  await prisma.pointsHistory.createMany({
    data: [
      {
        userId: createdUsers[1].id,
        points: 3.25,
        type: 'EARN',
        description: '回收物品获得积分',
        orderId: createdOrders[3].id,
      },
      {
        userId: createdUsers[0].id,
        points: 10.0,
        type: 'EARN',
        description: '新用户奖励',
      },
    ],
  });
  console.log('✓ 积分记录已创建');

  const exchangeItems = [
    {
      name: '洗衣液',
      description: '1kg 环保洗衣液',
      image: '🧴',
      pointsCost: 20,
      stock: 50,
      isActive: true,
    },
    {
      name: '环保袋',
      description: '可重复使用购物袋',
      image: '🛍️',
      pointsCost: 10,
      stock: 100,
      isActive: true,
    },
    {
      name: '抽纸',
      description: '原生竹浆抽纸（3包）',
      image: '🧻',
      pointsCost: 15,
      stock: 80,
      isActive: true,
    },
    {
      name: '洗洁精',
      description: '500ml 食品级洗洁精',
      image: '🧽',
      pointsCost: 25,
      stock: 30,
      isActive: true,
    },
    {
      name: '垃圾袋',
      description: '可降解垃圾袋（100只）',
      image: '🗑️',
      pointsCost: 12,
      stock: 60,
      isActive: true,
    },
  ];

  await prisma.exchangeItem.createMany({
    data: exchangeItems,
  });
  console.log('✓ 兑换商品已创建');

  console.log('✅ 数据库填充完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
