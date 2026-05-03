import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ShelfStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  MAINTENANCE: 'MAINTENANCE',
};

const OrderStatus = {
  PENDING: 'PENDING',
  PICKING: 'PICKING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

const Priority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
};

const TaskStatus = {
  PENDING: 'PENDING',
  PICKING: 'PICKING',
  COMPLETED: 'COMPLETED',
  SKIPPED: 'SKIPPED',
};

const AbnormalType = {
  SHORTAGE: 'SHORTAGE',
  MISPLACED: 'MISPLACED',
  DAMAGED: 'DAMAGED',
  EXPIRED: 'EXPIRED',
  OTHER: 'OTHER',
};

const TagStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
};

const CheckStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  DISCREPANCY: 'DISCREPANCY',
};

async function main() {
  console.log('开始清除现有数据...');
  
  await prisma.inventoryCheck.deleteMany({});
  await prisma.abnormalTag.deleteMany({});
  await prisma.pickingTask.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.sKU.deleteMany({});
  await prisma.shelf.deleteMany({});

  console.log('创建货架数据...');
  
  const zones = ['A', 'B', 'C', 'D', 'E'];
  const shelves: any[] = [];
  
  for (const zone of zones) {
    for (let row = 1; row <= 5; row++) {
      for (let col = 1; col <= 8; col++) {
        shelves.push({
          code: `${zone}-${String(row).padStart(2, '0')}-${String(col).padStart(2, '0')}`,
          zone,
          row,
          col,
          status: Math.random() > 0.1 ? ShelfStatus.ACTIVE : ShelfStatus.INACTIVE,
          description: `${zone}区 第${row}排 第${col}列`,
        });
      }
    }
  }

  await prisma.shelf.createMany({ data: shelves });
  const createdShelves = await prisma.shelf.findMany();
  console.log(`创建了 ${createdShelves.length} 个货架`);

  console.log('创建 SKU 数据...');
  
  const skuData = [
    { skuCode: 'SKU001', name: '矿泉水 550ml', category: '饮料', unit: '瓶' },
    { skuCode: 'SKU002', name: '纯牛奶 250ml', category: '乳制品', unit: '盒' },
    { skuCode: 'SKU003', name: '方便面 红烧牛肉', category: '食品', unit: '桶' },
    { skuCode: 'SKU004', name: '洗衣粉 5kg', category: '清洁用品', unit: '袋' },
    { skuCode: 'SKU005', name: '纸巾 抽纸', category: '日用品', unit: '包' },
    { skuCode: 'SKU006', name: '牙膏 180g', category: '个人护理', unit: '支' },
    { skuCode: 'SKU007', name: '肥皂 100g', category: '清洁用品', unit: '块' },
    { skuCode: 'SKU008', name: '巧克力 100g', category: '零食', unit: '块' },
    { skuCode: 'SKU009', name: '饼干 夹心', category: '零食', unit: '盒' },
    { skuCode: 'SKU010', name: '罐头 午餐肉', category: '食品', unit: '罐' },
    { skuCode: 'SKU011', name: '酱油 500ml', category: '调味品', unit: '瓶' },
    { skuCode: 'SKU012', name: '醋 500ml', category: '调味品', unit: '瓶' },
    { skuCode: 'SKU013', name: '盐 500g', category: '调味品', unit: '袋' },
    { skuCode: 'SKU014', name: '糖 1kg', category: '调味品', unit: '袋' },
    { skuCode: 'SKU015', name: '咖啡 速溶', category: '饮料', unit: '盒' },
    { skuCode: 'SKU016', name: '茶 绿茶', category: '饮料', unit: '盒' },
    { skuCode: 'SKU017', name: '洗衣液 2L', category: '清洁用品', unit: '瓶' },
    { skuCode: 'SKU018', name: '洗洁精 500ml', category: '清洁用品', unit: '瓶' },
    { skuCode: 'SKU019', name: '洗发水 400ml', category: '个人护理', unit: '瓶' },
    { skuCode: 'SKU020', name: '沐浴露 400ml', category: '个人护理', unit: '瓶' },
  ];

  await prisma.sKU.createMany({ data: skuData });
  const createdSkus = await prisma.sKU.findMany();
  console.log(`创建了 ${createdSkus.length} 个 SKU`);

  console.log('创建库存数据...');
  
  const inventories: any[] = [];
  const activeShelves = createdShelves.filter(s => s.status === ShelfStatus.ACTIVE);
  
  for (let i = 0; i < Math.min(activeShelves.length, createdSkus.length * 4); i++) {
    const shelf = activeShelves[i % activeShelves.length];
    const sku = createdSkus[i % createdSkus.length];
    const quantity = Math.floor(Math.random() * 80) + 5;
    const minThreshold = Math.floor(Math.random() * 20) + 5;
    
    inventories.push({
      shelfId: shelf.id,
      skuId: i < activeShelves.length * 0.8 ? sku.id : null,
      quantity: i < activeShelves.length * 0.8 ? quantity : 0,
      minThreshold,
      maxCapacity: 100,
      lastRestockedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
    });
  }

  for (const inv of inventories) {
    await prisma.inventory.create({
      data: inv,
    });
  }
  
  const createdInventories = await prisma.inventory.findMany({ include: { sku: true, shelf: true } });
  console.log(`创建了 ${createdInventories.length} 个库存记录`);

  console.log('创建订单数据...');
  
  const ordersData = [
    { orderNo: 'ORD20240503001', customerName: '张三', priority: Priority.HIGH, status: OrderStatus.PENDING },
    { orderNo: 'ORD20240503002', customerName: '李四', priority: Priority.NORMAL, status: OrderStatus.PENDING },
    { orderNo: 'ORD20240503003', customerName: '王五', priority: Priority.URGENT, status: OrderStatus.PENDING },
    { orderNo: 'ORD20240503004', customerName: '赵六', priority: Priority.LOW, status: OrderStatus.PICKING },
    { orderNo: 'ORD20240503005', customerName: '钱七', priority: Priority.NORMAL, status: OrderStatus.COMPLETED },
  ];

  for (const orderData of ordersData) {
    const order = await prisma.order.create({
      data: {
        orderNo: orderData.orderNo,
        customerName: orderData.customerName,
        priority: orderData.priority,
        status: orderData.status,
        orderItems: {
          create: [
            {
              skuId: createdSkus[0].id,
              requestedQty: Math.floor(Math.random() * 10) + 1,
              pickedQty: orderData.status === OrderStatus.COMPLETED ? Math.floor(Math.random() * 10) + 1 : 0,
            },
            {
              skuId: createdSkus[2].id,
              requestedQty: Math.floor(Math.random() * 5) + 1,
              pickedQty: orderData.status === OrderStatus.COMPLETED ? Math.floor(Math.random() * 5) + 1 : 0,
            },
            {
              skuId: createdSkus[4].id,
              requestedQty: Math.floor(Math.random() * 8) + 1,
              pickedQty: orderData.status === OrderStatus.COMPLETED ? Math.floor(Math.random() * 8) + 1 : 0,
            },
          ],
        },
      },
      include: { orderItems: true },
    });

    const inventoriesWithSku = createdInventories.filter(inv => inv.skuId);
    
    for (let i = 0; i < order.orderItems.length && i < inventoriesWithSku.length; i++) {
      const orderItem = order.orderItems[i];
      const inventory = inventoriesWithSku.find(inv => inv.skuId === orderItem.skuId) || inventoriesWithSku[i];
      
      if (inventory) {
        await prisma.pickingTask.create({
          data: {
            orderId: order.id,
            inventoryId: inventory.id,
            pathOrder: i + 1,
            qty: orderItem.requestedQty,
            pickedQty: order.status === OrderStatus.COMPLETED ? orderItem.requestedQty : 0,
            status: order.status === OrderStatus.COMPLETED 
              ? TaskStatus.COMPLETED 
              : order.status === OrderStatus.PICKING && i === 0 
                ? TaskStatus.PICKING 
                : TaskStatus.PENDING,
            pickedAt: order.status === OrderStatus.COMPLETED ? new Date() : null,
          },
        });
      }
    }
  }

  const createdOrders = await prisma.order.findMany({ include: { orderItems: true, pickingTasks: true } });
  console.log(`创建了 ${createdOrders.length} 个订单，${createdOrders.reduce((sum, o) => sum + o.orderItems.length, 0)} 个订单项，${createdOrders.reduce((sum, o) => sum + o.pickingTasks.length, 0)} 个拣货任务`);

  console.log('创建异常标记数据...');
  
  const lowStockInventories = createdInventories.filter(inv => inv.skuId && inv.quantity <= inv.minThreshold);
  
  for (let i = 0; i < Math.min(3, lowStockInventories.length); i++) {
    const inv = lowStockInventories[i];
    await prisma.abnormalTag.create({
      data: {
        inventoryId: inv.id,
        type: AbnormalType.SHORTAGE,
        description: `库存低于阈值，当前库存: ${inv.quantity}，阈值: ${inv.minThreshold}`,
        status: i === 0 ? TagStatus.OPEN : TagStatus.IN_PROGRESS,
        reportedBy: '系统自动检测',
      },
    });
  }

  const createdTags = await prisma.abnormalTag.findMany();
  console.log(`创建了 ${createdTags.length} 个异常标记`);

  console.log('创建盘点数据...');
  
  for (let i = 0; i < Math.min(5, createdInventories.length); i++) {
    const inv = createdInventories[i];
    const expectedQty = inv.quantity;
    const actualQty = i < 2 ? expectedQty - Math.floor(Math.random() * 5) : expectedQty;
    const difference = actualQty - expectedQty;
    
    await prisma.inventoryCheck.create({
      data: {
        inventoryId: inv.id,
        expectedQty,
        actualQty,
        difference,
        checkedBy: '盘点员' + (i + 1),
        status: difference !== 0 ? CheckStatus.DISCREPANCY : CheckStatus.COMPLETED,
        checkedAt: new Date(Date.now() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000),
      },
    });
  }

  const createdChecks = await prisma.inventoryCheck.findMany();
  console.log(`创建了 ${createdChecks.length} 个盘点记录`);

  console.log('种子数据创建完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
