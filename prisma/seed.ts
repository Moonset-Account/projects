import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始播种数据...');

  await prisma.$transaction([
    prisma.repairRequest.deleteMany(),
    prisma.reminder.deleteMany(),
    prisma.receipt.deleteMany(),
    prisma.billItem.deleteMany(),
    prisma.bill.deleteMany(),
    prisma.meterReading.deleteMany(),
    prisma.meter.deleteMany(),
    prisma.resident.deleteMany(),
    prisma.property.deleteMany(),
    prisma.building.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log('已清空现有数据');

  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      password: 'admin123',
      role: 'ADMIN',
      name: '系统管理员',
      phone: '13800138000',
    },
  });

  console.log('创建管理员用户:', admin.username);

  const residentUsers = await Promise.all([
    prisma.user.create({
      data: {
        username: 'resident1',
        password: 'resident123',
        role: 'RESIDENT',
        name: '张三',
        phone: '13900139001',
      },
    }),
    prisma.user.create({
      data: {
        username: 'resident2',
        password: 'resident123',
        role: 'RESIDENT',
        name: '李四',
        phone: '13900139002',
      },
    }),
    prisma.user.create({
      data: {
        username: 'resident3',
        password: 'resident123',
        role: 'RESIDENT',
        name: '王五',
        phone: '13900139003',
      },
    }),
  ]);

  console.log('创建住户用户:', residentUsers.map(u => u.username).join(', '));

  const buildings = await Promise.all([
    prisma.building.create({
      data: {
        name: '1栋',
        description: '老旧小区东楼',
        address: '幸福路88号',
        unitCount: 6,
      },
    }),
    prisma.building.create({
      data: {
        name: '2栋',
        description: '老旧小区西楼',
        address: '幸福路88号',
        unitCount: 5,
      },
    }),
    prisma.building.create({
      data: {
        name: '3栋',
        description: '老旧小区南楼',
        address: '幸福路88号',
        unitCount: 4,
      },
    }),
  ]);

  console.log('创建楼栋:', buildings.map(b => b.name).join(', '));

  const propertiesData = [
    { buildingIndex: 0, unitNumber: '101室', floor: 1, area: 60.5, rentAmount: 1500, residentName: '张三', idCard: '110101198001011234', phone: '13900139001', isOwner: false, userIndex: 0 },
    { buildingIndex: 0, unitNumber: '201室', floor: 2, area: 75.0, rentAmount: 1800, residentName: '李四', idCard: '110101198505055678', phone: '13900139002', isOwner: true, userIndex: 1 },
    { buildingIndex: 1, unitNumber: '101室', floor: 1, area: 68.0, rentAmount: 1600, residentName: '王五', idCard: '110101199010109012', phone: '13900139003', isOwner: false, userIndex: 2 },
    { buildingIndex: 1, unitNumber: '201室', floor: 2, area: 72.0, rentAmount: 1700, residentName: '赵六', idCard: '110101198808083456', phone: '13900139004', isOwner: true, userIndex: -1 },
    { buildingIndex: 2, unitNumber: '101室', floor: 1, area: 80.0, rentAmount: 2000, residentName: '钱七', idCard: '110101197503037890', phone: '13900139005', isOwner: true, userIndex: -1 },
    { buildingIndex: 2, unitNumber: '201室', floor: 2, area: 65.0, rentAmount: 1550, residentName: '孙八', idCard: '110101199212122345', phone: '13900139006', isOwner: false, userIndex: -1 },
  ];

  const properties: any[] = [];

  for (const data of propertiesData) {
    const building = buildings[data.buildingIndex];
    const user = data.userIndex >= 0 ? residentUsers[data.userIndex] : null;

    const property = await prisma.property.create({
      data: {
        buildingId: building.id,
        unitNumber: data.unitNumber,
        floor: data.floor,
        area: data.area,
        rentAmount: data.rentAmount,
        resident: {
          create: {
            name: data.residentName,
            idCard: data.idCard,
            phone: data.phone,
            isOwner: data.isOwner,
            moveInDate: new Date('2023-01-15'),
            userId: user?.id,
          },
        },
      },
      include: { resident: true },
    });

    properties.push(property);
    console.log('创建房产:', building.name, property.unitNumber, '住户:', property.resident?.name);
  }

  const meters: any[] = [];

  for (let i = 0; i < properties.length; i++) {
    const property = properties[i];
    
    const electricityMeter = await prisma.meter.create({
      data: {
        propertyId: property.id,
        meterNumber: `ELEC-${1001 + i}`,
        type: 'ELECTRICITY',
        unit: '度',
        initialReading: 1000 + i * 50,
        currentReading: 1800 + i * 80,
        lastReading: 1550 + i * 70,
        lastReadingDate: new Date('2024-11-30'),
        tier1Limit: 200,
        tier1Price: 0.60,
        tier2Limit: 400,
        tier2Price: 0.65,
        tier3Price: 0.90,
      },
    });
    meters.push(electricityMeter);

    const waterMeter = await prisma.meter.create({
      data: {
        propertyId: property.id,
        meterNumber: `WATER-${1001 + i}`,
        type: 'WATER',
        unit: '吨',
        initialReading: 200 + i * 10,
        currentReading: 280 + i * 15,
        lastReading: 265 + i * 12,
        lastReadingDate: new Date('2024-11-30'),
        tier1Limit: 20,
        tier1Price: 3.00,
        tier2Limit: 30,
        tier2Price: 4.00,
        tier3Price: 5.00,
      },
    });
    meters.push(waterMeter);

    console.log('为房产', property.unitNumber, '创建水电表');
  }

  const readings: any[] = [];
  
  for (const meter of meters) {
    const startReading = meter.initialReading;
    const usagePerMonth = meter.type === 'ELECTRICITY' ? 250 + Math.random() * 100 : 18 + Math.random() * 10;
    
    for (let month = 9; month <= 12; month++) {
      const reading = startReading + usagePerMonth * (month - 8);
      const readingDate = new Date(2024, month, 0);
      
      const meterReading = await prisma.meterReading.create({
        data: {
          meterId: meter.id,
          readingDate,
          reading: Math.round(reading),
          readingType: 'manual',
          operator: '管理员',
        },
      });
      readings.push(meterReading);
    }
  }

  console.log('创建抄表记录:', readings.length, '条');

  const billingMonths = ['2024-09', '2024-10', '2024-11', '2024-12'];
  const statuses = ['PAID', 'PAID', 'PENDING', 'OVERDUE'];

  for (let propIndex = 0; propIndex < properties.length; propIndex++) {
    const property = properties[propIndex];
    
    for (let monthIndex = 0; monthIndex < billingMonths.length; monthIndex++) {
      const billingMonth = billingMonths[monthIndex];
      const status = propIndex < 3 ? statuses[monthIndex] : (monthIndex < 2 ? 'PAID' : 'OVERDUE');
      
      const rentAmount = property.rentAmount;
      const electricityUsage = 220 + Math.random() * 100;
      const waterUsage = 15 + Math.random() * 10;
      
      let electricityAmount = 0;
      let eTier1 = 0, eTier2 = 0, eTier3 = 0;
      
      if (electricityUsage <= 200) {
        eTier1 = electricityUsage;
        electricityAmount = electricityUsage * 0.60;
      } else if (electricityUsage <= 400) {
        eTier1 = 200;
        eTier2 = electricityUsage - 200;
        electricityAmount = 200 * 0.60 + (electricityUsage - 200) * 0.65;
      } else {
        eTier1 = 200;
        eTier2 = 200;
        eTier3 = electricityUsage - 400;
        electricityAmount = 200 * 0.60 + 200 * 0.65 + (electricityUsage - 400) * 0.90;
      }
      
      let waterAmount = 0;
      let wTier1 = 0, wTier2 = 0, wTier3 = 0;
      
      if (waterUsage <= 20) {
        wTier1 = waterUsage;
        waterAmount = waterUsage * 3.00;
      } else if (waterUsage <= 30) {
        wTier1 = 20;
        wTier2 = waterUsage - 20;
        waterAmount = 20 * 3.00 + (waterUsage - 20) * 4.00;
      } else {
        wTier1 = 20;
        wTier2 = 10;
        wTier3 = waterUsage - 30;
        waterAmount = 20 * 3.00 + 10 * 4.00 + (waterUsage - 30) * 5.00;
      }
      
      const totalAmount = rentAmount + electricityAmount + waterAmount;
      
      const bill = await prisma.bill.create({
        data: {
          propertyId: property.id,
          billingMonth,
          dueDate: new Date(2024, monthIndex + 10, 15),
          rentAmount: rentAmount,
          electricityAmount: Math.round(electricityAmount * 100) / 100,
          waterAmount: Math.round(waterAmount * 100) / 100,
          totalAmount: Math.round(totalAmount * 100) / 100,
          paidAmount: status === 'PAID' ? (Math.round(totalAmount * 100) / 100) : 0,
          status,
          paidDate: status === 'PAID' ? new Date(2024, monthIndex + 10, 10) : null,
          items: {
            create: [
              {
                type: 'RENT',
                description: `${property.unitNumber} ${billingMonth} 房屋租金`,
                quantity: 1,
                unit: '月',
                unitPrice: rentAmount,
                amount: rentAmount,
              },
              {
                type: 'ELECTRICITY',
                description: `${property.unitNumber} ${billingMonth} 电费`,
                quantity: Math.round(electricityUsage * 100) / 100,
                unit: '度',
                unitPrice: 0.60,
                amount: Math.round(electricityAmount * 100) / 100,
                tierDetails: JSON.stringify({
                  tier1: { usage: Math.round(eTier1 * 100) / 100, price: 0.60, amount: Math.round(eTier1 * 0.60 * 100) / 100 },
                  tier2: { usage: Math.round(eTier2 * 100) / 100, price: 0.65, amount: Math.round(eTier2 * 0.65 * 100) / 100 },
                  tier3: { usage: Math.round(eTier3 * 100) / 100, price: 0.90, amount: Math.round(eTier3 * 0.90 * 100) / 100 },
                }),
              },
              {
                type: 'WATER',
                description: `${property.unitNumber} ${billingMonth} 水费`,
                quantity: Math.round(waterUsage * 100) / 100,
                unit: '吨',
                unitPrice: 3.00,
                amount: Math.round(waterAmount * 100) / 100,
                tierDetails: JSON.stringify({
                  tier1: { usage: Math.round(wTier1 * 100) / 100, price: 3.00, amount: Math.round(wTier1 * 3.00 * 100) / 100 },
                  tier2: { usage: Math.round(wTier2 * 100) / 100, price: 4.00, amount: Math.round(wTier2 * 4.00 * 100) / 100 },
                  tier3: { usage: Math.round(wTier3 * 100) / 100, price: 5.00, amount: Math.round(wTier3 * 5.00 * 100) / 100 },
                }),
              },
            ],
          },
        },
        include: { items: true, property: { include: { resident: true } } },
      });

      if (status === 'PAID') {
        await prisma.receipt.create({
          data: {
            billId: bill.id,
            receiptNo: `RCP-${billingMonth.replace('-', '')}${String(propIndex + 1).padStart(4, '0')}`,
            amount: bill.totalAmount,
            paidDate: bill.paidDate!,
            payer: bill.property.resident?.name,
            paymentMethod: '微信支付',
          },
        });
      }

      if (status === 'OVERDUE') {
        await prisma.reminder.create({
          data: {
            billId: bill.id,
            reminderDate: new Date(2024, monthIndex + 10, 20),
            method: 'SMS',
            status: 'SENT',
            operator: '管理员',
            note: '已发送短信催缴',
          },
        });
      }

      console.log('创建账单:', billingMonth, '房产:', property.unitNumber, '状态:', status);
    }
  }

  const repairTitles = [
    '水管漏水',
    '电灯不亮',
    '门锁损坏',
    '窗户漏风',
    '下水道堵塞',
    '空调故障',
    '热水器坏了',
    '抽油烟机故障',
  ];

  const repairStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'PENDING'];
  const repairPriorities = ['normal', 'urgent', 'normal', 'urgent'];

  for (let i = 0; i < 8; i++) {
    const propIndex = i % properties.length;
    const property = properties[propIndex];
    const statusIndex = i % 4;
    
    await prisma.repairRequest.create({
      data: {
        propertyId: property.id,
        residentId: property.resident?.id,
        title: repairTitles[i],
        description: `${repairTitles[i]}需要维修，请尽快处理。已经影响正常使用了。`,
        contactName: property.resident?.name,
        contactPhone: property.resident?.phone,
        status: repairStatuses[statusIndex],
        priority: repairPriorities[statusIndex],
        assignedTo: statusIndex === 0 ? null : '张师傅',
        scheduledDate: statusIndex === 0 ? null : new Date(2024, 11, 10 + i),
        completedDate: statusIndex === 2 ? new Date(2024, 11, 12 + i) : null,
        resolution: statusIndex === 2 ? '已更换配件，问题解决' : null,
      },
    });

    console.log('创建报修申请:', repairTitles[i], '状态:', repairStatuses[statusIndex]);
  }

  console.log('');
  console.log('========================================');
  console.log('数据播种完成!');
  console.log('========================================');
  console.log('');
  console.log('登录信息:');
  console.log('----------------------------------------');
  console.log('管理员账号: admin / admin123');
  console.log('住户账号1: resident1 / resident123 (张三 - 1栋 101室');
  console.log('住户账号2: resident2 / resident123 (李四) - 1栋 201室');
  console.log('住户账号3: resident3 / resident123 (王五) - 2栋 101室');
  console.log('----------------------------------------');
  console.log('');
  console.log('启动命令: npm run dev');
  console.log('========================================');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
