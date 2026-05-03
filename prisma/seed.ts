import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("开始播种数据...");

  // 创建顾问
  const consultants = await prisma.consultant.createMany({
    data: [
      {
        name: "张美丽",
        phone: "13800138001",
        email: "zhangmeili@example.com",
      },
      {
        name: "李婷婷",
        phone: "13800138002",
        email: "litingting@example.com",
      },
      {
        name: "王芳芳",
        phone: "13800138003",
        email: "wangfangfang@example.com",
      },
    ],
  });

  console.log("顾问创建完成:", consultants.count);

  // 获取顾问
  const allConsultants = await prisma.consultant.findMany();

  // 创建会员
  const members = await prisma.member.createMany({
    data: [
      {
        name: "刘小姐",
        phone: "13900139001",
        email: "liuxiaojie@example.com",
        gender: "女",
        birthDate: new Date("1990-05-15"),
        joinDate: new Date("2023-01-10"),
        skinTags: "干性,敏感,缺水",
        totalSpent: 5800,
        lastVisitDate: new Date("2026-04-25"),
        nextVisitDate: new Date("2026-05-05"),
        consultantId: allConsultants[0].id,
      },
      {
        name: "陈女士",
        phone: "13900139002",
        email: "chennvshi@example.com",
        gender: "女",
        birthDate: new Date("1985-08-20"),
        joinDate: new Date("2022-06-15"),
        skinTags: "油性,痘痘肌,毛孔粗大",
        totalSpent: 12600,
        lastVisitDate: new Date("2026-04-28"),
        nextVisitDate: new Date("2026-05-08"),
        consultantId: allConsultants[0].id,
      },
      {
        name: "王小姐",
        phone: "13900139003",
        email: "wangxiaojie@example.com",
        gender: "女",
        birthDate: new Date("1995-12-10"),
        joinDate: new Date("2024-02-20"),
        skinTags: "混合性,暗沉,色斑",
        totalSpent: 3200,
        lastVisitDate: new Date("2026-04-15"),
        nextVisitDate: new Date("2026-05-01"),
        consultantId: allConsultants[1].id,
      },
      {
        name: "张女士",
        phone: "13900139004",
        email: "zhangnvshi@example.com",
        gender: "女",
        birthDate: new Date("1988-03-25"),
        joinDate: new Date("2021-11-05"),
        skinTags: "干性,细纹,松弛",
        totalSpent: 25800,
        lastVisitDate: new Date("2026-04-30"),
        nextVisitDate: new Date("2026-05-10"),
        consultantId: allConsultants[1].id,
      },
      {
        name: "赵小姐",
        phone: "13900139005",
        email: "zhaoxiaojie@example.com",
        gender: "女",
        birthDate: new Date("1992-07-18"),
        joinDate: new Date("2023-09-12"),
        skinTags: "敏感性,泛红,薄角质",
        totalSpent: 8900,
        lastVisitDate: new Date("2026-04-20"),
        nextVisitDate: new Date("2026-05-03"),
        consultantId: allConsultants[2].id,
      },
    ],
  });

  console.log("会员创建完成:", members.count);

  // 获取会员
  const allMembers = await prisma.member.findMany();

  // 创建疗程项目
  const treatments = await prisma.treatment.createMany({
    data: [
      {
        name: "深层清洁护理",
        description: "深层清洁毛孔，去除黑头粉刺",
        durationMinutes: 60,
        price: 380,
        category: "基础护理",
        isActive: true,
      },
      {
        name: "补水保湿护理",
        description: "深层补水，改善皮肤干燥",
        durationMinutes: 75,
        price: 480,
        category: "基础护理",
        isActive: true,
      },
      {
        name: "美白淡斑护理",
        description: "淡化色斑，提亮肤色",
        durationMinutes: 90,
        price: 680,
        category: "功效护理",
        isActive: true,
      },
      {
        name: "抗衰紧致护理",
        description: "提拉紧致，淡化细纹",
        durationMinutes: 90,
        price: 880,
        category: "功效护理",
        isActive: true,
      },
      {
        name: "敏感修护护理",
        description: "修复敏感肌肤，增强皮肤屏障",
        durationMinutes: 75,
        price: 580,
        category: "修护护理",
        isActive: true,
      },
      {
        name: "祛痘控油护理",
        description: "控制油脂分泌，改善痘痘肌",
        durationMinutes: 60,
        price: 420,
        category: "功效护理",
        isActive: true,
      },
    ],
  });

  console.log("疗程创建完成:", treatments.count);

  // 获取疗程
  const allTreatments = await prisma.treatment.findMany();

  // 创建疗程包
  const treatmentPackages = await prisma.treatmentPackage.createMany({
    data: [
      {
        name: "深层清洁年卡",
        description: "12次深层清洁护理",
        totalSessions: 12,
        remainingSessions: 8,
        originalPrice: 4560,
        discountedPrice: 3800,
        purchaseDate: new Date("2026-01-15"),
        validFrom: new Date("2026-01-15"),
        validTo: new Date("2027-01-15"),
        memberId: allMembers[0].id,
      },
      {
        name: "补水保湿套盒",
        description: "10次补水保湿护理",
        totalSessions: 10,
        remainingSessions: 5,
        originalPrice: 4800,
        discountedPrice: 4000,
        purchaseDate: new Date("2026-02-20"),
        validFrom: new Date("2026-02-20"),
        validTo: new Date("2027-02-20"),
        memberId: allMembers[0].id,
      },
      {
        name: "抗衰紧致VIP套餐",
        description: "20次抗衰紧致护理",
        totalSessions: 20,
        remainingSessions: 15,
        originalPrice: 17600,
        discountedPrice: 12800,
        purchaseDate: new Date("2025-11-10"),
        validFrom: new Date("2025-11-10"),
        validTo: new Date("2026-11-10"),
        memberId: allMembers[1].id,
      },
      {
        name: "美白淡斑疗程",
        description: "8次美白淡斑护理",
        totalSessions: 8,
        remainingSessions: 3,
        originalPrice: 5440,
        discountedPrice: 4800,
        purchaseDate: new Date("2026-03-05"),
        validFrom: new Date("2026-03-05"),
        validTo: new Date("2027-03-05"),
        memberId: allMembers[2].id,
      },
      {
        name: "敏感修护套盒",
        description: "15次敏感修护护理",
        totalSessions: 15,
        remainingSessions: 10,
        originalPrice: 8700,
        discountedPrice: 7200,
        purchaseDate: new Date("2025-12-20"),
        validFrom: new Date("2025-12-20"),
        validTo: new Date("2026-12-20"),
        memberId: allMembers[4].id,
      },
    ],
  });

  console.log("疗程包创建完成:", treatmentPackages.count);

  // 获取疗程包
  const allPackages = await prisma.treatmentPackage.findMany();

  // 创建护理记录
  const careRecords = await prisma.careRecord.createMany({
    data: [
      {
        memberId: allMembers[0].id,
        treatmentPackageId: allPackages[0].id,
        treatmentName: "深层清洁护理",
        date: new Date("2026-04-25"),
        notes: "客户今天皮肤状态较好，T区油脂分泌正常。建议下次护理增加补水项目。",
        skinCondition: "皮肤水润，毛孔清洁度良好",
        productsUsed: "温和洁面乳,深层清洁面膜,保湿精华液",
        nextReminder: new Date("2026-05-05"),
      },
      {
        memberId: allMembers[0].id,
        treatmentPackageId: allPackages[1].id,
        treatmentName: "补水保湿护理",
        date: new Date("2026-04-10"),
        notes: "客户近期工作压力大，皮肤有些干燥缺水。已进行深层补水护理。",
        skinCondition: "皮肤干燥，有轻微脱皮现象",
        productsUsed: "保湿洁面,玻尿酸精华,补水面膜,锁水乳液",
        nextReminder: new Date("2026-04-24"),
      },
      {
        memberId: allMembers[1].id,
        treatmentPackageId: allPackages[2].id,
        treatmentName: "抗衰紧致护理",
        date: new Date("2026-04-28"),
        notes: "客户反馈法令纹有所改善，继续坚持护理。已使用射频仪进行提拉。",
        skinCondition: "皮肤紧致度提升，细纹淡化",
        productsUsed: "抗衰精华,射频凝胶,紧致面膜,抗衰面霜",
        nextReminder: new Date("2026-05-08"),
      },
      {
        memberId: allMembers[1].id,
        treatmentPackageId: allPackages[2].id,
        treatmentName: "抗衰紧致护理",
        date: new Date("2026-04-14"),
        notes: "进行了眼周抗衰护理，客户反馈眼周细纹有所改善。",
        skinCondition: "眼周细纹明显，皮肤松弛",
        productsUsed: "眼周抗衰精华,眼膜,紧致面霜",
        nextReminder: new Date("2026-04-28"),
      },
      {
        memberId: allMembers[2].id,
        treatmentPackageId: allPackages[3].id,
        treatmentName: "美白淡斑护理",
        date: new Date("2026-04-15"),
        notes: "客户色斑主要集中在颧骨位置，已使用淡斑精华导入。建议注意防晒。",
        skinCondition: "颧骨有明显色斑，肤色暗沉",
        productsUsed: "美白洁面,淡斑精华,美白面膜,防晒隔离",
        nextReminder: new Date("2026-05-01"),
      },
      {
        memberId: allMembers[4].id,
        treatmentPackageId: allPackages[4].id,
        treatmentName: "敏感修护护理",
        date: new Date("2026-04-20"),
        notes: "客户近期换季皮肤泛红，已进行舒缓修护护理。建议使用温和护肤品。",
        skinCondition: "面部泛红，皮肤敏感，角质层薄",
        productsUsed: "舒缓洁面,修护精华,舒缓面膜,修护面霜",
        nextReminder: new Date("2026-05-03"),
      },
    ],
  });

  console.log("护理记录创建完成:", careRecords.count);

  // 创建跟进记录
  const followUps = await prisma.followUp.createMany({
    data: [
      {
        memberId: allMembers[0].id,
        title: "护理后回访",
        notes: "回访深层清洁护理后的皮肤状态，确认是否有不适",
        status: "completed",
        priority: "normal",
        scheduledAt: new Date("2026-04-26"),
        completedAt: new Date("2026-04-26"),
      },
      {
        memberId: allMembers[0].id,
        title: "提醒预约",
        notes: "提醒客户预约下次护理时间",
        status: "pending",
        priority: "high",
        scheduledAt: new Date("2026-05-03"),
      },
      {
        memberId: allMembers[1].id,
        title: "抗衰产品推荐",
        notes: "推荐客户居家抗衰护理产品",
        status: "pending",
        priority: "normal",
        scheduledAt: new Date("2026-05-05"),
      },
      {
        memberId: allMembers[2].id,
        title: "美白疗程跟进",
        notes: "跟进美白疗程效果，确认是否需要调整方案",
        status: "completed",
        priority: "normal",
        scheduledAt: new Date("2026-04-20"),
        completedAt: new Date("2026-04-20"),
      },
      {
        memberId: allMembers[3].id,
        title: "流失预警",
        notes: "客户超过30天未到店，需要主动联系",
        status: "pending",
        priority: "high",
        scheduledAt: new Date("2026-05-01"),
      },
      {
        memberId: allMembers[4].id,
        title: "敏感肌肤护理建议",
        notes: "给客户提供换季敏感肌肤护理建议",
        status: "pending",
        priority: "medium",
        scheduledAt: new Date("2026-05-02"),
      },
    ],
  });

  console.log("跟进记录创建完成:", followUps.count);

  // 创建购买记录
  const purchases = await prisma.purchase.createMany({
    data: [
      {
        memberId: allMembers[0].id,
        name: "深层清洁年卡",
        amount: 3800,
        date: new Date("2026-01-15"),
        notes: "购买12次深层清洁护理年卡",
      },
      {
        memberId: allMembers[0].id,
        name: "补水保湿套盒",
        amount: 4000,
        date: new Date("2026-02-20"),
        notes: "购买10次补水保湿护理套盒",
      },
      {
        memberId: allMembers[1].id,
        name: "抗衰紧致VIP套餐",
        amount: 12800,
        date: new Date("2025-11-10"),
        notes: "购买20次抗衰紧致护理VIP套餐",
      },
      {
        memberId: allMembers[2].id,
        name: "美白淡斑疗程",
        amount: 4800,
        date: new Date("2026-03-05"),
        notes: "购买8次美白淡斑护理疗程",
      },
      {
        memberId: allMembers[4].id,
        name: "敏感修护套盒",
        amount: 7200,
        date: new Date("2025-12-20"),
        notes: "购买15次敏感修护护理套盒",
      },
    ],
  });

  console.log("购买记录创建完成:", purchases.count);

  console.log("所有数据播种完成！");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
