import { PrismaClient, VehicleStatus, DocumentType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始播种数据...');

  // 创建提成规则
  await prisma.commissionRule.createMany({
    data: [
      {
        name: '低利润提成',
        minProfitMargin: 0,
        maxProfitMargin: 10,
        commissionRate: 2,
        isActive: true,
      },
      {
        name: '中利润提成',
        minProfitMargin: 10,
        maxProfitMargin: 20,
        commissionRate: 5,
        isActive: true,
      },
      {
        name: '高利润提成',
        minProfitMargin: 20,
        maxProfitMargin: null,
        commissionRate: 8,
        isActive: true,
      },
    ],
  });

  // 创建示例车辆1 - 已销售
  const vehicle1 = await prisma.vehicle.create({
    data: {
      vin: '1HGCM82633A004352',
      licensePlate: '京A12345',
      brand: '本田',
      model: '雅阁',
      year: 2020,
      mileage: 35000,
      color: '白色',
      intakePrice: 120000,
      estimatedMarketPrice: 145000,
      status: VehicleStatus.SOLD,
      intakeDate: new Date('2024-01-15'),
      saleDate: new Date('2024-02-20'),
      salePrice: 158000,
      salesPerson: '张三',
    },
  });

  // 创建车辆1的缺陷
  await prisma.defect.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        category: '外观',
        description: '前保险杠右侧有轻微划痕',
        severity: '轻微',
        estimatedCost: 500,
        isFixed: true,
      },
      {
        vehicleId: vehicle1.id,
        category: '内饰',
        description: '驾驶座椅左侧有磨损',
        severity: '中等',
        estimatedCost: 1200,
        isFixed: true,
      },
    ],
  });

  // 创建车辆1的整备项
  await prisma.preparationItem.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        category: '外观修复',
        name: '保险杠喷漆修复',
        description: '修复前保险杠右侧划痕',
        estimatedCost: 500,
        actualCost: 480,
        isCompleted: true,
        completedAt: new Date('2024-01-20'),
      },
      {
        vehicleId: vehicle1.id,
        category: '内饰清洁',
        name: '座椅翻新',
        description: '驾驶座椅磨损修复',
        estimatedCost: 1200,
        actualCost: 1100,
        isCompleted: true,
        completedAt: new Date('2024-01-22'),
      },
      {
        vehicleId: vehicle1.id,
        category: '保养',
        name: '机油更换',
        description: '常规保养',
        estimatedCost: 300,
        actualCost: 280,
        isCompleted: true,
        completedAt: new Date('2024-01-25'),
      },
      {
        vehicleId: vehicle1.id,
        category: '美容',
        name: '全车精洗',
        description: '内饰外观深度清洁',
        estimatedCost: 500,
        actualCost: 450,
        isCompleted: true,
        completedAt: new Date('2024-01-28'),
      },
    ],
  });

  // 创建车辆1的图片
  await prisma.vehicleImage.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20honda%20accord%202020%20sedan%20front%20view%20showroom%20lighting&image_size=square',
        category: '外观',
        description: '车辆正面照',
      },
      {
        vehicleId: vehicle1.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20honda%20accord%202020%20interior%20leather%20seats%20dashboard&image_size=square',
        category: '内饰',
        description: '内饰全景',
      },
    ],
  });

  // 创建车辆1的证件
  await prisma.document.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        type: DocumentType.REGISTRATION,
        documentNumber: 'REG2024001',
        issueDate: new Date('2020-01-10'),
        expiryDate: new Date('2026-01-10'),
      },
      {
        vehicleId: vehicle1.id,
        type: DocumentType.INSURANCE,
        documentNumber: 'INS2024001',
        issueDate: new Date('2024-01-15'),
        expiryDate: new Date('2025-01-14'),
      },
      {
        vehicleId: vehicle1.id,
        type: DocumentType.INSPECTION,
        documentNumber: 'INS2024002',
        issueDate: new Date('2024-01-20'),
        expiryDate: new Date('2025-01-19'),
      },
    ],
  });

  // 创建车辆1的支出
  await prisma.expense.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        category: '整备',
        description: '外观修复费用',
        amount: 480,
        date: new Date('2024-01-20'),
      },
      {
        vehicleId: vehicle1.id,
        category: '整备',
        description: '座椅翻新费用',
        amount: 1100,
        date: new Date('2024-01-22'),
      },
      {
        vehicleId: vehicle1.id,
        category: '保养',
        description: '机油更换',
        amount: 280,
        date: new Date('2024-01-25'),
      },
      {
        vehicleId: vehicle1.id,
        category: '美容',
        description: '全车精洗',
        amount: 450,
        date: new Date('2024-01-28'),
      },
      {
        vehicleId: vehicle1.id,
        category: '过户',
        description: '过户手续费',
        amount: 500,
        date: new Date('2024-02-20'),
      },
    ],
  });

  // 创建示例车辆2 - 整备中
  const vehicle2 = await prisma.vehicle.create({
    data: {
      vin: '1N4BL4BV5KC249219',
      licensePlate: '京B67890',
      brand: '日产',
      model: '天籁',
      year: 2019,
      mileage: 52000,
      color: '黑色',
      intakePrice: 95000,
      estimatedMarketPrice: 115000,
      status: VehicleStatus.PREPARATION,
      intakeDate: new Date('2024-03-10'),
    },
  });

  // 创建车辆2的缺陷
  await prisma.defect.createMany({
    data: [
      {
        vehicleId: vehicle2.id,
        category: '发动机',
        description: '怠速时有轻微抖动',
        severity: '中等',
        estimatedCost: 2000,
        isFixed: false,
      },
      {
        vehicleId: vehicle2.id,
        category: '轮胎',
        description: '左后胎花纹磨损严重',
        severity: '严重',
        estimatedCost: 800,
        isFixed: true,
      },
      {
        vehicleId: vehicle2.id,
        category: '电子',
        description: '倒车雷达偶尔失灵',
        severity: '轻微',
        estimatedCost: 300,
        isFixed: false,
      },
    ],
  });

  // 创建车辆2的整备项
  await prisma.preparationItem.createMany({
    data: [
      {
        vehicleId: vehicle2.id,
        category: '轮胎',
        name: '更换左后轮胎',
        description: '轮胎花纹磨损严重需更换',
        estimatedCost: 800,
        actualCost: 750,
        isCompleted: true,
        completedAt: new Date('2024-03-15'),
      },
      {
        vehicleId: vehicle2.id,
        category: '发动机',
        name: '发动机检修',
        description: '检查怠速抖动问题',
        estimatedCost: 2000,
        actualCost: null,
        isCompleted: false,
      },
      {
        vehicleId: vehicle2.id,
        category: '电子',
        name: '倒车雷达检修',
        description: '排查偶尔失灵问题',
        estimatedCost: 300,
        actualCost: null,
        isCompleted: false,
      },
      {
        vehicleId: vehicle2.id,
        category: '美容',
        name: '全车抛光打蜡',
        description: '黑色车漆保养',
        estimatedCost: 800,
        actualCost: null,
        isCompleted: false,
      },
    ],
  });

  // 创建车辆2的图片
  await prisma.vehicleImage.createMany({
    data: [
      {
        vehicleId: vehicle2.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=black%20nissan%20teana%202019%20sedan%20side%20view%20professional&image_size=square',
        category: '外观',
        description: '车辆侧面照',
      },
    ],
  });

  // 创建车辆2的证件
  await prisma.document.createMany({
    data: [
      {
        vehicleId: vehicle2.id,
        type: DocumentType.REGISTRATION,
        documentNumber: 'REG2024003',
        issueDate: new Date('2019-05-20'),
        expiryDate: new Date('2025-05-20'),
      },
      {
        vehicleId: vehicle2.id,
        type: DocumentType.INSURANCE,
        documentNumber: 'INS2024004',
        issueDate: new Date('2024-03-10'),
        expiryDate: new Date('2024-12-01'),
      },
    ],
  });

  // 创建示例车辆3 - 待售
  const vehicle3 = await prisma.vehicle.create({
    data: {
      vin: '5YJSA1E22GF123456',
      licensePlate: '京C11111',
      brand: '特斯拉',
      model: 'Model S',
      year: 2021,
      mileage: 28000,
      color: '红色',
      intakePrice: 280000,
      estimatedMarketPrice: 330000,
      status: VehicleStatus.READY,
      intakeDate: new Date('2024-04-01'),
    },
  });

  // 创建车辆3的整备项
  await prisma.preparationItem.createMany({
    data: [
      {
        vehicleId: vehicle3.id,
        category: '美容',
        name: '深度清洁消毒',
        description: '电动车内饰深度清洁',
        estimatedCost: 600,
        actualCost: 550,
        isCompleted: true,
        completedAt: new Date('2024-04-05'),
      },
      {
        vehicleId: vehicle3.id,
        category: '检测',
        name: '电池健康检测',
        description: '全面电池状态检查',
        estimatedCost: 300,
        actualCost: 300,
        isCompleted: true,
        completedAt: new Date('2024-04-06'),
      },
    ],
  });

  // 创建车辆3的图片
  await prisma.vehicleImage.createMany({
    data: [
      {
        vehicleId: vehicle3.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=red%20tesla%20model%20s%202021%20electric%20car%20front%20angle&image_size=square',
        category: '外观',
        description: '车辆正面',
      },
      {
        vehicleId: vehicle3.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=red%20tesla%20model%20s%20interior%20touchscreen%20premium&image_size=square',
        category: '内饰',
        description: '中控大屏',
      },
    ],
  });

  console.log('数据播种完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
