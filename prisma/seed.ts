import { PrismaClient } from '@prisma/client';
import { addDays, subDays, format, startOfDay } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('开始清理现有数据...');
  
  await prisma.restockRecommendation.deleteMany({});
  await prisma.shipmentNode.deleteMany({});
  await prisma.shipment.deleteMany({});
  await prisma.salesData.deleteMany({});
  await prisma.sKUInventory.deleteMany({});
  await prisma.warehouse.deleteMany({});
  await prisma.sKU.deleteMany({});

  console.log('创建仓库数据...');
  
  const warehouses = await prisma.warehouse.createMany({
    data: [
      { code: 'US-CA1', name: '美国加州仓库1', location: 'California, USA', type: 'FBA' },
      { code: 'US-TX1', name: '美国德州仓库1', location: 'Texas, USA', type: 'FBA' },
      { code: 'EU-UK1', name: '英国仓库1', location: 'UK', type: 'FBA' },
      { code: 'JP-TK1', name: '日本东京仓库1', location: 'Tokyo, Japan', type: 'FBA' },
    ],
  });

  const warehouseList = await prisma.warehouse.findMany();

  console.log('创建 SKU 数据...');
  
  const skusData = [
    {
      skuCode: 'SKU-001',
      name: '无线蓝牙耳机 Pro',
      description: '高品质无线蓝牙耳机，支持降噪',
      unit: '件',
      leadTime: 14,
      safetyStock: 50,
      minOrderQty: 100,
      price: 299.99,
      cost: 45.00,
      category: '电子产品',
      isActive: true,
    },
    {
      skuCode: 'SKU-002',
      name: '智能手表 Series 5',
      description: '运动健康监测智能手表',
      unit: '件',
      leadTime: 21,
      safetyStock: 30,
      minOrderQty: 50,
      price: 399.99,
      cost: 65.00,
      category: '电子产品',
      isActive: true,
    },
    {
      skuCode: 'SKU-003',
      name: '便携式充电宝 20000mAh',
      description: '大容量移动电源，快速充电',
      unit: '件',
      leadTime: 10,
      safetyStock: 80,
      minOrderQty: 200,
      price: 49.99,
      cost: 8.00,
      category: '配件',
      isActive: true,
    },
    {
      skuCode: 'SKU-004',
      name: '笔记本支架 可调节',
      description: '人体工学笔记本电脑支架',
      unit: '件',
      leadTime: 25,
      safetyStock: 40,
      minOrderQty: 80,
      price: 79.99,
      cost: 15.00,
      category: '办公',
      isActive: true,
    },
    {
      skuCode: 'SKU-005',
      name: 'RGB 游戏鼠标',
      description: '高DPI专业游戏鼠标',
      unit: '件',
      leadTime: 12,
      safetyStock: 60,
      minOrderQty: 150,
      price: 59.99,
      cost: 12.00,
      category: '电子产品',
      isActive: true,
    },
  ];

  for (const sku of skusData) {
    await prisma.sKU.create({ data: sku });
  }

  const skuList = await prisma.sKU.findMany();

  console.log('创建库存数据...');
  
  for (const sku of skuList) {
    for (const warehouse of warehouseList.slice(0, 2)) {
      const availableQty = Math.floor(Math.random() * 200) + 50;
      const reservedQty = Math.floor(Math.random() * 30);
      const inboundQty = Math.floor(Math.random() * 100);

      await prisma.sKUInventory.create({
        data: {
          skuId: sku.id,
          warehouseId: warehouse.id,
          availableQty,
          reservedQty,
          inboundQty,
        },
      });
    }
  }

  console.log('创建销售数据（过去90天）...');
  
  const today = startOfDay(new Date());
  
  for (const sku of skuList) {
    for (let i = 0; i < 90; i++) {
      const date = subDays(today, i);
      
      const baseSales = 
        sku.skuCode === 'SKU-001' ? 25 :
        sku.skuCode === 'SKU-002' ? 15 :
        sku.skuCode === 'SKU-003' ? 40 :
        sku.skuCode === 'SKU-004' ? 12 :
        20;
      
      const variation = Math.floor(Math.random() * baseSales * 0.4) - baseSales * 0.2;
      const quantitySold = Math.max(1, Math.floor(baseSales + variation));
      
      const isPromotionDay = i % 14 === 0;
      const finalQty = isPromotionDay ? Math.floor(quantitySold * 1.8) : quantitySold;
      
      const avgPrice = Number(sku.price) * (0.95 + Math.random() * 0.1);
      const revenue = finalQty * avgPrice;

      await prisma.salesData.create({
        data: {
          skuId: sku.id,
          date,
          quantitySold: finalQty,
          revenue,
          avgPrice,
          ordersCount: Math.floor(finalQty * (0.8 + Math.random() * 0.4)),
          visitorsCount: Math.floor(finalQty * 20),
          conversionRate: 0.03 + Math.random() * 0.02,
          isPromotionDay,
        },
      });
    }
  }

  console.log('创建在途批次数据...');
  
  const shipmentsData = [
    {
      skuCode: 'SKU-001',
      shipmentNumber: 'SHP-2026-001',
      status: 'IN_TRANSIT',
      quantity: 500,
      shippedDate: subDays(today, 7),
      estimatedArrival: addDays(today, 7),
      origin: '深圳',
      destination: 'US-CA1',
      logisticsProvider: 'DHL',
      trackingNumber: 'DHL1234567890',
      shippingCost: 850.00,
    },
    {
      skuCode: 'SKU-002',
      shipmentNumber: 'SHP-2026-002',
      status: 'AT_PORT',
      quantity: 300,
      shippedDate: subDays(today, 14),
      estimatedArrival: addDays(today, 3),
      origin: '上海',
      destination: 'US-CA1',
      logisticsProvider: 'FedEx',
      trackingNumber: 'FEDEX9876543210',
      shippingCost: 620.00,
    },
    {
      skuCode: 'SKU-003',
      shipmentNumber: 'SHP-2026-003',
      status: 'DELIVERED',
      quantity: 1000,
      shippedDate: subDays(today, 21),
      estimatedArrival: subDays(today, 3),
      actualArrival: subDays(today, 4),
      origin: '广州',
      destination: 'US-TX1',
      logisticsProvider: 'UPS',
      trackingNumber: 'UPS1122334455',
      shippingCost: 1200.00,
    },
    {
      skuCode: 'SKU-001',
      shipmentNumber: 'SHP-2026-004',
      status: 'CREATED',
      quantity: 300,
      origin: '深圳',
      destination: 'US-TX1',
      logisticsProvider: 'DHL',
      shippingCost: 550.00,
    },
    {
      skuCode: 'SKU-005',
      shipmentNumber: 'SHP-2026-005',
      status: 'CUSTOMS_CLEARANCE',
      quantity: 600,
      shippedDate: subDays(today, 10),
      estimatedArrival: addDays(today, 5),
      origin: '杭州',
      destination: 'US-CA1',
      logisticsProvider: 'EMS',
      trackingNumber: 'EMS9988776655',
      shippingCost: 720.00,
    },
  ];

  const shipmentNodesTemplate: Record<string, Array<{ nodeType: string; description: string; daysOffset: number; isCompleted: boolean }>> = {
    'CREATED': [
      { nodeType: 'ORDER_PLACED', description: '订单已创建', daysOffset: 0, isCompleted: true },
    ],
    'IN_TRANSIT': [
      { nodeType: 'ORDER_PLACED', description: '订单已创建', daysOffset: -7, isCompleted: true },
      { nodeType: 'PICKED_UP', description: '已揽收', daysOffset: -6, isCompleted: true },
      { nodeType: 'DEPARTED_ORIGIN', description: '离开发货地', daysOffset: -5, isCompleted: true },
      { nodeType: 'IN_TRANSIT', description: '运输中', daysOffset: 0, isCompleted: false },
    ],
    'AT_PORT': [
      { nodeType: 'ORDER_PLACED', description: '订单已创建', daysOffset: -14, isCompleted: true },
      { nodeType: 'PICKED_UP', description: '已揽收', daysOffset: -13, isCompleted: true },
      { nodeType: 'DEPARTED_ORIGIN', description: '离开发货地', daysOffset: -12, isCompleted: true },
      { nodeType: 'CUSTOMS_EXPORT', description: '出口清关完成', daysOffset: -11, isCompleted: true },
      { nodeType: 'ARRIVED_AT_PORT', description: '到达目的港', daysOffset: -1, isCompleted: true },
      { nodeType: 'CUSTOMS_IMPORT', description: '进口清关中', daysOffset: 0, isCompleted: false },
    ],
    'CUSTOMS_CLEARANCE': [
      { nodeType: 'ORDER_PLACED', description: '订单已创建', daysOffset: -10, isCompleted: true },
      { nodeType: 'PICKED_UP', description: '已揽收', daysOffset: -9, isCompleted: true },
      { nodeType: 'DEPARTED_ORIGIN', description: '离开发货地', daysOffset: -8, isCompleted: true },
      { nodeType: 'ARRIVED_AT_PORT', description: '到达目的港', daysOffset: -2, isCompleted: true },
      { nodeType: 'CUSTOMS_CLEARANCE', description: '海关查验中', daysOffset: 0, isCompleted: false },
    ],
    'DELIVERED': [
      { nodeType: 'ORDER_PLACED', description: '订单已创建', daysOffset: -21, isCompleted: true },
      { nodeType: 'PICKED_UP', description: '已揽收', daysOffset: -20, isCompleted: true },
      { nodeType: 'DEPARTED_ORIGIN', description: '离开发货地', daysOffset: -19, isCompleted: true },
      { nodeType: 'CUSTOMS_EXPORT', description: '出口清关完成', daysOffset: -18, isCompleted: true },
      { nodeType: 'ARRIVED_AT_PORT', description: '到达目的港', daysOffset: -8, isCompleted: true },
      { nodeType: 'CUSTOMS_IMPORT', description: '进口清关完成', daysOffset: -6, isCompleted: true },
      { nodeType: 'LAST_MILE', description: '末端派送中', daysOffset: -5, isCompleted: true },
      { nodeType: 'DELIVERED', description: '已签收', daysOffset: -4, isCompleted: true },
    ],
  };

  for (const shipmentData of shipmentsData) {
    const sku = skuList.find(s => s.skuCode === shipmentData.skuCode);
    if (!sku) continue;

    const shipment = await prisma.shipment.create({
      data: {
        skuId: sku.id,
        shipmentNumber: shipmentData.shipmentNumber,
        status: shipmentData.status,
        quantity: shipmentData.quantity,
        shippedDate: shipmentData.shippedDate,
        estimatedArrival: shipmentData.estimatedArrival,
        actualArrival: shipmentData.actualArrival,
        origin: shipmentData.origin,
        destination: shipmentData.destination,
        logisticsProvider: shipmentData.logisticsProvider,
        trackingNumber: shipmentData.trackingNumber,
        shippingCost: shipmentData.shippingCost,
      },
    });

    const nodes = shipmentNodesTemplate[shipmentData.status] || [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const timestamp = addDays(shipmentData.shippedDate || today, node.daysOffset);
      
      await prisma.shipmentNode.create({
        data: {
          shipmentId: shipment.id,
          nodeType: node.nodeType,
          location: node.nodeType.includes('ORIGIN') ? shipmentData.origin : 
                   node.nodeType.includes('PORT') || node.nodeType.includes('CUSTOMS') ? '洛杉矶港' :
                   node.nodeType.includes('DELIVERED') ? shipmentData.destination : null,
          timestamp,
          status: node.isCompleted ? 'COMPLETED' : 'PENDING',
          description: node.description,
          isCompleted: node.isCompleted,
          completedAt: node.isCompleted ? timestamp : null,
        },
      });
    }
  }

  console.log('创建补货建议数据...');
  
  const recommendationsData = [
    {
      skuCode: 'SKU-001',
      recommendedQty: 800,
      reason: '日销量稳定增长，库存仅够维持12天，考虑到14天的交货期，建议立即补货',
      riskLevel: 'HIGH',
      daysOfStock: 12,
    },
    {
      skuCode: 'SKU-002',
      recommendedQty: 400,
      reason: '库存充足，但有一批在途即将到达，建议在途入库后评估是否需要补货',
      riskLevel: 'LOW',
      daysOfStock: 45,
    },
    {
      skuCode: 'SKU-003',
      recommendedQty: 1500,
      reason: '促销活动即将到来，历史促销期间销量增长80%，建议提前备货',
      riskLevel: 'MEDIUM',
      daysOfStock: 22,
    },
    {
      skuCode: 'SKU-004',
      recommendedQty: 200,
      reason: '销量稳定，但库存偏低，考虑到较长的交货期（25天），建议适量补货',
      riskLevel: 'MEDIUM',
      daysOfStock: 18,
    },
    {
      skuCode: 'SKU-005',
      recommendedQty: 0,
      reason: '库存充足，且有一批在途即将清关完成，暂不需要补货',
      riskLevel: 'LOW',
      daysOfStock: 55,
    },
  ];

  for (const recData of recommendationsData) {
    const sku = skuList.find(s => s.skuCode === recData.skuCode);
    if (!sku) continue;

    const inventory = await prisma.sKUInventory.findFirst({
      where: { skuId: sku.id },
    });

    const salesData = await prisma.salesData.findMany({
      where: { skuId: sku.id },
      take: 30,
      orderBy: { date: 'desc' },
    });

    const avgDailySales = salesData.reduce((sum, s) => sum + s.quantitySold, 0) / salesData.length;
    const currentStock = inventory?.availableQty || 0;
    const inTransitShipments = await prisma.shipment.findMany({
      where: { 
        skuId: sku.id,
        status: { in: ['CREATED', 'IN_TRANSIT', 'AT_PORT', 'CUSTOMS_CLEARANCE'] }
      },
    });
    const inTransitQty = inTransitShipments.reduce((sum, s) => sum + s.quantity, 0);

    await prisma.restockRecommendation.create({
      data: {
        skuId: sku.id,
        recommendationDate: today,
        recommendedQty: recData.recommendedQty,
        reason: recData.reason,
        riskLevel: recData.riskLevel,
        currentStock,
        inTransitQty,
        avgDailySales,
        daysOfStock: recData.daysOfStock,
        estimatedOutOfStockDate: addDays(today, Math.floor(recData.daysOfStock)),
        isActioned: recData.riskLevel === 'HIGH',
        actionedAt: recData.riskLevel === 'HIGH' ? today : null,
        actionedBy: recData.riskLevel === 'HIGH' ? 'System' : null,
      },
    });
  }

  console.log('数据创建完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
