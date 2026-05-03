import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始生成示例数据...');

  const phone1 = await prisma.phone.create({
    data: {
      imei: '356789012345678',
      brand: 'Apple',
      model: 'iPhone 14 Pro',
      storage: '256GB',
      color: '深空黑',
      purchasePrice: 4500,
      status: 'INSPECTION',
      createdAt: new Date('2024-01-15'),
    },
  });

  const phone2 = await prisma.phone.create({
    data: {
      imei: '869876543210987',
      brand: 'Huawei',
      model: 'Mate 60 Pro',
      storage: '512GB',
      color: '雅川青',
      purchasePrice: 3800,
      salePrice: 5200,
      status: 'SOLD',
      warrantyExpiry: new Date('2024-10-15'),
      createdAt: new Date('2024-01-10'),
    },
  });

  const phone3 = await prisma.phone.create({
    data: {
      imei: '351234567890123',
      brand: 'Xiaomi',
      model: 'Xiaomi 14',
      storage: '256GB',
      color: '白色',
      purchasePrice: 2200,
      status: 'REPAIRING',
      createdAt: new Date('2024-01-20'),
    },
  });

  const phone4 = await prisma.phone.create({
    data: {
      imei: '860987654321098',
      brand: 'OPPO',
      model: 'Find X7',
      storage: '256GB',
      color: '海阔天空',
      purchasePrice: 2800,
      status: 'READY',
      warrantyExpiry: new Date('2024-08-20'),
      createdAt: new Date('2024-02-01'),
    },
  });

  const phone5 = await prisma.phone.create({
    data: {
      imei: '355556667778889',
      brand: 'vivo',
      model: 'X100 Pro',
      storage: '512GB',
      color: '蓝色',
      purchasePrice: 3200,
      status: 'PENDING',
      createdAt: new Date('2024-02-05'),
    },
  });

  const inspection1 = await prisma.inspection.create({
    data: {
      phoneId: phone1.id,
      conditionGrade: 'B_PLUS',
      defectLevel: 'MINOR',
      estimatedValue: 5200,
      notes: '屏幕左下角有轻微划痕，电池健康度92%',
      photos: JSON.stringify([
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iPhone%2014%20Pro%20front%20view%20with%20minor%20scratch%20on%20screen&image_size=square',
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iPhone%2014%20Pro%20back%20view%20space%20black&image_size=square',
      ]),
    },
  });

  const testItems1 = [
    { category: 'DISPLAY', name: '显示正常', passed: true },
    { category: 'DISPLAY', name: '无坏点', passed: true },
    { category: 'DISPLAY', name: '无漏光', passed: true },
    { category: 'DISPLAY', name: '无色斑', passed: true },
    { category: 'CAMERA', name: '前置正常', passed: true },
    { category: 'CAMERA', name: '后置正常', passed: true },
    { category: 'CAMERA', name: '闪光灯正常', passed: true },
    { category: 'CAMERA', name: '对焦正常', passed: true },
    { category: 'BATTERY', name: '充电正常', passed: true },
    { category: 'BATTERY', name: '无鼓包', passed: true },
    { category: 'BATTERY', name: '健康度≥80%', passed: true },
    { category: 'CONNECTIVITY', name: 'WiFi正常', passed: true },
    { category: 'CONNECTIVITY', name: '蓝牙正常', passed: true },
    { category: 'CONNECTIVITY', name: 'GPS正常', passed: true },
    { category: 'CONNECTIVITY', name: 'NFC正常', passed: true },
    { category: 'TOUCH', name: '触摸正常', passed: true },
    { category: 'TOUCH', name: '无断触', passed: true },
    { category: 'TOUCH', name: '边缘触摸正常', passed: true },
    { category: 'SOUND', name: '听筒正常', passed: true },
    { category: 'SOUND', name: '扬声器正常', passed: true },
    { category: 'SOUND', name: '麦克风正常', passed: true },
    { category: 'BUTTONS', name: '电源键正常', passed: true },
    { category: 'BUTTONS', name: '音量键正常', passed: true },
    { category: 'BUTTONS', name: '静音键正常', passed: true },
    { category: 'FINGERPRINT', name: '指纹识别正常', passed: true },
    { category: 'FINGERPRINT', name: '录入正常', passed: true },
    { category: 'NETWORK', name: '4G/5G正常', passed: true },
    { category: 'NETWORK', name: '通话正常', passed: true },
    { category: 'NETWORK', name: '信号正常', passed: true },
  ];

  for (const item of testItems1) {
    await prisma.testItem.create({
      data: {
        inspectionId: inspection1.id,
        ...item,
      },
    });
  }

  const inspection2 = await prisma.inspection.create({
    data: {
      phoneId: phone2.id,
      conditionGrade: 'A',
      defectLevel: 'NONE',
      estimatedValue: 4800,
      notes: '成色非常好，无明显划痕，电池健康度95%',
      photos: JSON.stringify([
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huawei%20Mate%2060%20Pro%20front%20view%20excellent%20condition&image_size=square',
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huawei%20Mate%2060%20Pro%20back%20view%20blue%20color&image_size=square',
      ]),
    },
  });

  const repair2_1 = await prisma.repair.create({
    data: {
      phoneId: phone2.id,
      category: 'SOFTWARE',
      item: '系统刷机',
      cost: 50,
      technician: '张工',
      status: 'COMPLETED',
      completedAt: new Date('2024-01-12'),
      notes: '清除ID锁，升级最新系统',
    },
  });

  const repair2_2 = await prisma.repair.create({
    data: {
      phoneId: phone2.id,
      category: 'FRAME',
      item: '边框抛光',
      cost: 80,
      technician: '李工',
      status: 'COMPLETED',
      completedAt: new Date('2024-01-13'),
      notes: '去除轻微划痕',
    },
  });

  const repair3_1 = await prisma.repair.create({
    data: {
      phoneId: phone3.id,
      category: 'DISPLAY',
      item: '屏幕总成更换',
      cost: 650,
      technician: '王工',
      status: 'IN_PROGRESS',
      notes: '屏幕碎裂，需要更换原装屏幕',
    },
  });

  const repair3_2 = await prisma.repair.create({
    data: {
      phoneId: phone3.id,
      category: 'BATTERY',
      item: '电池更换',
      cost: 120,
      technician: '张工',
      status: 'PENDING',
      notes: '电池健康度72%，建议更换',
    },
  });

  const inspection4 = await prisma.inspection.create({
    data: {
      phoneId: phone4.id,
      conditionGrade: 'A_PLUS',
      defectLevel: 'NONE',
      estimatedValue: 3500,
      notes: '准新状态，无任何使用痕迹',
      photos: JSON.stringify([
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=OPPO%20Find%20X7%20front%20view%20brand%20new%20condition&image_size=square',
        'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=OPPO%20Find%20X7%20back%20view%20blue%20sky%20color&image_size=square',
      ]),
    },
  });

  const testItems4 = testItems1.map(item => ({
    ...item,
    inspectionId: inspection4.id,
  }));

  for (const item of testItems4) {
    await prisma.testItem.create({
      data: item,
    });
  }

  console.log('示例数据生成完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
