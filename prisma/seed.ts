import { PrismaClient, CustomerStage, IntentLevel, ShipmentStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("开始播种数据...");

  const customers = await prisma.customer.createManyAndReturn({
    data: [
      {
        name: "John Smith",
        company: "Global Trading Inc.",
        email: "john@globaltrading.com",
        phone: "+1-555-0101",
        country: "USA",
        stage: CustomerStage.SAMPLE_SENT,
        intentLevel: IntentLevel.HIGH,
        source: "Alibaba",
        notes: "对电子产品感兴趣，需要样品测试",
      },
      {
        name: "Maria Garcia",
        company: "European Imports Ltd",
        email: "maria@europeanimports.eu",
        phone: "+34-555-0102",
        country: "Spain",
        stage: CustomerStage.NEGOTIATION,
        intentLevel: IntentLevel.VERY_HIGH,
        source: "Trade Show",
        notes: "大型进口商，有稳定订单需求",
      },
      {
        name: "Ahmed Hassan",
        company: "Middle East Trading",
        email: "ahmed@middleeasttrading.ae",
        phone: "+971-555-0103",
        country: "UAE",
        stage: CustomerStage.CONTACTED,
        intentLevel: IntentLevel.MEDIUM,
        source: "LinkedIn",
        notes: "新联系客户，初步接触中",
      },
      {
        name: "Sarah Chen",
        company: "Pacific Distributors",
        email: "sarah@pacificdistributors.au",
        phone: "+61-555-0104",
        country: "Australia",
        stage: CustomerStage.CLOSED_WON,
        intentLevel: IntentLevel.VERY_HIGH,
        source: "Referral",
        notes: "已成交客户，定期补货中",
      },
      {
        name: "Alex Johnson",
        company: "North American Supplies",
        email: "alex@nasupplies.com",
        phone: "+1-555-0105",
        country: "Canada",
        stage: CustomerStage.LEAD,
        intentLevel: IntentLevel.LOW,
        source: "Website Inquiry",
        notes: "网站咨询，等待回复",
      },
    ],
  });

  console.log("创建客户数据:", customers.length);

  const sample1 = await prisma.sample.create({
    data: {
      name: "无线蓝牙耳机",
      description: "高端主动降噪蓝牙耳机，支持蓝牙5.3",
      sku: "BLUETOOTH-001",
      imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=premium%20wireless%20bluetooth%20earbuds%20white%20background%20product%20photo&image_size=square_hd",
      category: "电子产品",
      material: "ABS塑料",
      color: "黑色",
      size: "小型",
      weight: 0.05,
      unitCost: 15.5,
      quantity: 2,
      totalCost: 31.0,
      tags: ["热销", "样品", "耳机"],
      customerId: customers[0].id,
    },
  });

  const sample2 = await prisma.sample.create({
    data: {
      name: "智能手表",
      description: "全触屏智能手表，心率监测，GPS定位",
      sku: "WATCH-002",
      imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20watch%20silver%20black%20strap%20minimal%20product%20photo%20white%20background&image_size=square_hd",
      category: "电子产品",
      material: "铝合金",
      color: "银色",
      size: "44mm",
      weight: 0.045,
      unitCost: 28.0,
      quantity: 1,
      totalCost: 28.0,
      tags: ["智能", "手表", "样品"],
      customerId: customers[0].id,
    },
  });

  const sample3 = await prisma.sample.create({
    data: {
      name: "USB-C 快充充电器",
      description: "65W GaN 氮化镓充电器，多口输出",
      sku: "CHARGER-003",
      imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=usb%20c%20fast%20charger%20gan%20technology%20compact%20design%20white%20product%20photo&image_size=square_hd",
      category: "配件",
      material: "PC防火材料",
      color: "白色",
      size: "小型",
      weight: 0.1,
      unitCost: 8.5,
      quantity: 3,
      totalCost: 25.5,
      tags: ["配件", "充电器", "样品"],
      customerId: customers[1].id,
    },
  });

  const sample4 = await prisma.sample.create({
    data: {
      name: "便携式蓝牙音箱",
      description: "防水便携音箱，360度环绕音效",
      sku: "SPEAKER-004",
      imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=portable%20bluetooth%20speaker%20waterproof%20blue%20color%20modern%20design%20product%20photo&image_size=square_hd",
      category: "音频设备",
      material: "硅胶+塑料",
      color: "蓝色",
      size: "中型",
      weight: 0.25,
      unitCost: 12.0,
      quantity: 1,
      totalCost: 12.0,
      tags: ["音频", "音箱", "样品"],
      customerId: customers[3].id,
    },
  });

  const sample5 = await prisma.sample.create({
    data: {
      name: "LED 台灯",
      description: "护眼LED台灯，三档调光，USB充电",
      sku: "LAMP-005",
      imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20led%20desk%20lamp%20white%20minimalist%20design%20product%20photo&image_size=square_hd",
      category: "家居照明",
      material: "ABS+铝合金",
      color: "白色",
      size: "可调",
      weight: 0.5,
      unitCost: 18.0,
      quantity: 2,
      totalCost: 36.0,
      tags: ["照明", "台灯", "样品"],
      customerId: customers[2].id,
    },
  });

  console.log("创建样品数据");

  const shipment1 = await prisma.shipment.create({
    data: {
      trackingNumber: "SF1234567890CN",
      courier: "顺丰国际",
      status: ShipmentStatus.DELIVERED,
      shippingCost: 45.0,
      shippingDate: new Date("2026-04-20"),
      estimatedArrival: new Date("2026-04-27"),
      actualArrival: new Date("2026-04-25"),
      sampleId: sample1.id,
      statusHistory: {
        create: [
          {
            status: ShipmentStatus.PREPARING,
            location: "深圳仓库",
            description: "样品已入库，准备发货",
            timestamp: new Date("2026-04-19T09:00:00"),
          },
          {
            status: ShipmentStatus.SHIPPED,
            location: "深圳宝安机场",
            description: "已交寄顺丰，开始运输",
            timestamp: new Date("2026-04-20T14:30:00"),
          },
          {
            status: ShipmentStatus.IN_TRANSIT,
            location: "香港中转",
            description: "抵达香港，安排国际航班",
            timestamp: new Date("2026-04-21T08:00:00"),
          },
          {
            status: ShipmentStatus.CUSTOMS,
            location: "洛杉矶海关",
            description: "抵达美国，清关中",
            timestamp: new Date("2026-04-23T11:00:00"),
          },
          {
            status: ShipmentStatus.DELIVERED,
            location: "洛杉矶",
            description: "客户已签收",
            timestamp: new Date("2026-04-25T16:00:00"),
          },
        ],
      },
    },
  });

  const shipment2 = await prisma.shipment.create({
    data: {
      trackingNumber: "DHL9876543210",
      courier: "DHL",
      status: ShipmentStatus.IN_TRANSIT,
      shippingCost: 58.0,
      shippingDate: new Date("2026-04-28"),
      estimatedArrival: new Date("2026-05-03"),
      sampleId: sample2.id,
      statusHistory: {
        create: [
          {
            status: ShipmentStatus.PREPARING,
            location: "东莞工厂",
            description: "样品已准备完毕",
            timestamp: new Date("2026-04-27T10:00:00"),
          },
          {
            status: ShipmentStatus.SHIPPED,
            location: "广州DHL网点",
            description: "DHL取件",
            timestamp: new Date("2026-04-28T15:00:00"),
          },
          {
            status: ShipmentStatus.IN_TRANSIT,
            location: "法兰克福中转",
            description: "德国中转，运往西班牙",
            timestamp: new Date("2026-04-29T20:00:00"),
          },
        ],
      },
    },
  });

  const shipment3 = await prisma.shipment.create({
    data: {
      trackingNumber: "FEDEX1122334455",
      courier: "FedEx",
      status: ShipmentStatus.SHIPPED,
      shippingCost: 32.0,
      shippingDate: new Date("2026-04-30"),
      estimatedArrival: new Date("2026-05-05"),
      sampleId: sample3.id,
      statusHistory: {
        create: [
          {
            status: ShipmentStatus.PREPARING,
            location: "深圳仓库",
            description: "样品已打包",
            timestamp: new Date("2026-04-29T11:00:00"),
          },
          {
            status: ShipmentStatus.SHIPPED,
            location: "深圳FedEx",
            description: "FedEx已取件",
            timestamp: new Date("2026-04-30T09:00:00"),
          },
        ],
      },
    },
  });

  console.log("创建快递数据");

  await prisma.followupRecord.createMany({
    data: [
      {
        content: "首次联系客户，介绍公司和产品，客户对蓝牙耳机感兴趣",
        method: "Email",
        nextAction: "发送产品目录和报价单",
        nextActionAt: new Date("2026-04-25"),
        customerId: customers[0].id,
        createdAt: new Date("2026-04-20"),
      },
      {
        content: "客户回复邮件，对蓝牙耳机样品感兴趣，要求寄送样品",
        method: "Email",
        nextAction: "安排样品寄送",
        nextActionAt: new Date("2026-04-22"),
        customerId: customers[0].id,
        createdAt: new Date("2026-04-21"),
      },
      {
        content: "样品已寄出，提供快递单号给客户",
        method: "WhatsApp",
        nextAction: "跟踪快递状态，跟进客户收到后联系",
        nextActionAt: new Date("2026-04-27"),
        customerId: customers[0].id,
        createdAt: new Date("2026-04-22"),
      },
      {
        content: "客户已签收样品，跟进反馈良好",
        method: "Phone",
        nextAction: "3天后跟进样品测试结果",
        nextActionAt: new Date("2026-04-28"),
        customerId: customers[0].id,
        createdAt: new Date("2026-04-25"),
      },
      {
        content: "参加展会认识，客户对智能手表和充电器感兴趣",
        method: "Face to Face",
        nextAction: "发送详细报价",
        nextActionAt: new Date("2026-04-20"),
        customerId: customers[1].id,
        createdAt: new Date("2026-04-15"),
      },
      {
        content: "报价已发送，等待客户确认",
        method: "Email",
        nextAction: "3天后跟进",
        nextActionAt: new Date("2026-04-23"),
        customerId: customers[1].id,
        createdAt: new Date("2026-04-20"),
      },
      {
        content: "LinkedIn联系，介绍公司产品",
        method: "LinkedIn",
        nextAction: "发送产品目录",
        nextActionAt: new Date("2026-04-28"),
        customerId: customers[2].id,
        createdAt: new Date("2026-04-26"),
      },
      {
        content: "客户已下试订单，已确认付款",
        method: "Email",
        nextAction: "安排生产",
        nextActionAt: new Date("2026-04-10"),
        customerId: customers[3].id,
        createdAt: new Date("2026-04-05"),
      },
      {
        content: "订单已发货",
        method: "Phone",
        nextAction: "跟进收货后联系",
        nextActionAt: new Date("2026-04-18"),
        customerId: customers[3].id,
        createdAt: new Date("2026-04-15"),
      },
    ],
  });

  console.log("创建跟进记录");

  await prisma.reminder.createMany({
    data: [
      {
        title: "跟进 John Smith 样品测试反馈",
        description: "John 已收到样品，需要跟进测试结果",
        dueAt: new Date("2026-05-02"),
        priority: "HIGH",
        customerId: customers[0].id,
      },
      {
        title: "跟进 Maria Garcia 报价确认",
        description: "报价已发送3天，需要跟进客户反馈",
        dueAt: new Date("2026-05-01"),
        priority: "HIGH",
        customerId: customers[1].id,
      },
      {
        title: "发送产品目录给 Ahmed Hassan",
        description: "LinkedIn联系后需要发送产品目录",
        dueAt: new Date("2026-05-03"),
        priority: "MEDIUM",
        customerId: customers[2].id,
      },
      {
        title: "回复 Alex Johnson 网站咨询",
        description: "网站咨询未回复",
        dueAt: new Date("2026-05-02"),
        priority: "MEDIUM",
        customerId: customers[4].id,
      },
      {
        title: "跟进 Sarah Chen 补货需求",
        description: "老客户，定期跟进补货",
        dueAt: new Date("2026-05-05"),
        priority: "LOW",
        customerId: customers[3].id,
      },
    ],
  });

  console.log("创建提醒数据");

  console.log("数据播种完成！");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
