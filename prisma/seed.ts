import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始种子数据...');

  await prisma.transaction.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.zone.deleteMany();
  await prisma.product.deleteMany();

  const zones = await prisma.zone.createMany({
    data: [
      { id: 'zone-a', name: 'A区 - 电子元件', code: 'A', color: '#3b82f6' },
      { id: 'zone-b', name: 'B区 - 机械设备', code: 'B', color: '#10b981' },
      { id: 'zone-c', name: 'C区 - 包装材料', code: 'C', color: '#f59e0b' }
    ]
  });

  const slots = [];
  for (let row = 1; row <= 5; row++) {
    for (let col = 1; col <= 6; col++) {
      const zoneId = row <= 2 ? 'zone-a' : (row <= 4 ? 'zone-b' : 'zone-c');
      const rowLetter = String.fromCharCode(65 + row - 1);
      const code = `${rowLetter}-${String(col).padStart(2, '0')}`;
      
      slots.push({
        code,
        name: `货位 ${code}`,
        row,
        col,
        capacity: 10,
        zoneId
      });
    }
  }

  await prisma.slot.createMany({ data: slots });

  const products = [
    { id: 'prod-1', barcode: 'PRD001', name: '电阻器 100Ω', description: '碳膜电阻器，精度±5%', unit: '件' },
    { id: 'prod-2', barcode: 'PRD002', name: '电容器 10μF', description: '电解电容器，耐压50V', unit: '件' },
    { id: 'prod-3', barcode: 'PRD003', name: 'LED灯珠 5mm', description: '红色发光二极管', unit: '件' },
    { id: 'prod-4', barcode: 'PRD004', name: '电机 M-100', description: '直流减速电机，12V', unit: '台' },
    { id: 'prod-5', barcode: 'PRD005', name: '轴承 6203', description: '深沟球轴承', unit: '个' },
    { id: 'prod-6', barcode: 'PRD006', name: '纸箱 40*30*20', description: '标准包装纸箱', unit: '个' },
    { id: 'prod-7', barcode: 'PRD007', name: '气泡膜', description: '缓冲包装材料', unit: '卷' },
    { id: 'prod-8', barcode: 'PRD008', name: '胶带 透明', description: '封箱胶带', unit: '卷' }
  ];

  await prisma.product.createMany({ data: products });

  const allSlots = await prisma.slot.findMany();
  const allProducts = await prisma.product.findMany();

  const inventories = [
    { slotId: allSlots[0].id, productId: allProducts[0].id, quantity: 5 },
    { slotId: allSlots[1].id, productId: allProducts[1].id, quantity: 3 },
    { slotId: allSlots[2].id, productId: allProducts[2].id, quantity: 8 },
    { slotId: allSlots[6].id, productId: allProducts[3].id, quantity: 2 },
    { slotId: allSlots[7].id, productId: allProducts[4].id, quantity: 4 },
    { slotId: allSlots[12].id, productId: allProducts[5].id, quantity: 6 },
    { slotId: allSlots[13].id, productId: allProducts[6].id, quantity: 3 },
    { slotId: allSlots[14].id, productId: allProducts[7].id, quantity: 7 }
  ];

  await prisma.inventory.createMany({ data: inventories });

  const transactions = [
    {
      type: 'IN',
      barcode: 'PRD001',
      productName: '电阻器 100Ω',
      slotCode: 'A-01',
      quantity: 5,
      operator: '张三',
      status: 'NORMAL'
    },
    {
      type: 'IN',
      barcode: 'PRD002',
      productName: '电容器 10μF',
      slotCode: 'A-02',
      quantity: 3,
      operator: '李四',
      status: 'NORMAL'
    },
    {
      type: 'IN',
      barcode: 'PRD004',
      productName: '电机 M-100',
      slotCode: 'B-01',
      quantity: 2,
      operator: '王五',
      status: 'NORMAL'
    },
    {
      type: 'OUT',
      barcode: 'PRD001',
      productName: '电阻器 100Ω',
      slotCode: 'A-01',
      quantity: 2,
      operator: '张三',
      status: 'NORMAL'
    },
    {
      type: 'OUT',
      barcode: 'PRD002',
      productName: '电容器 10μF',
      slotCode: 'A-02',
      quantity: 1,
      operator: '李四',
      status: 'ABNORMAL',
      remark: '产品质量异常，退回'
    }
  ];

  await prisma.transaction.createMany({ data: transactions });

  console.log('种子数据完成！');
  console.log(`区域: ${zones.count} 个`);
  console.log(`货位: ${slots.length} 个`);
  console.log(`产品: ${products.length} 个`);
  console.log(`库存: ${inventories.length} 条`);
  console.log(`交易: ${transactions.length} 条`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
