import { PrismaClient } from "@prisma/client";
import { addDays, subDays, subMonths, format } from "date-fns";

const prisma = new PrismaClient();

const sampleCustomers = [
  { name: "张小美", phone: "13800138001", allergyNote: null },
  { name: "李婷婷", phone: "13800138002", allergyNote: "对OPI品牌甲油胶过敏" },
  { name: "王芳芳", phone: "13800138003", allergyNote: null },
  { name: "陈思琪", phone: "13800138004", allergyNote: null },
  { name: "刘梦瑶", phone: "13800138005", allergyNote: "皮肤敏感，建议使用温和甲油胶" },
  { name: "周雅琳", phone: "13800138006", allergyNote: null },
  { name: "吴雨萱", phone: "13800138007", allergyNote: null },
  { name: "郑晓雯", phone: "13800138008", allergyNote: null },
];

const nailStyles = [
  {
    name: "法式渐变",
    price: 298,
    gelCodes: ["OPI-12", "CND-08"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20french%20tip%20nail%20art%20with%20gradient%20pink%20and%20white%20manicure%20photography&image_size=square_hd",
    ],
  },
  {
    name: "猫眼石款",
    price: 358,
    gelCodes: ["CHANEL-45", "DIOR-22"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cat%20eye%20nail%20art%20with%20magnetic%20gel%20polish%20shimmering%20effect%20photography&image_size=square_hd",
    ],
  },
  {
    name: "裸色简约",
    price: 198,
    gelCodes: ["OPI-03"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=minimalist%20nude%20color%20nails%20elegant%20simple%20manicure%20photography&image_size=square_hd",
    ],
  },
  {
    name: "红色新年款",
    price: 388,
    gelCodes: ["CND-15", "OPI-28"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=festive%20red%20nail%20art%20with%20gold%20glitter%20chinese%20new%20year%20style%20photography&image_size=square_hd",
    ],
  },
  {
    name: "大理石纹",
    price: 428,
    gelCodes: ["DIOR-05", "CHANEL-12"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=marble%20pattern%20nail%20art%20white%20and%20gray%20elegant%20textured%20manicure%20photography&image_size=square_hd",
    ],
  },
  {
    name: "粉钻星空",
    price: 458,
    gelCodes: ["OPI-33", "CND-42"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sparkly%20pink%20diamond%20nail%20art%20with%20rhinestones%20glamorous%20manicure%20photography&image_size=square_hd",
    ],
  },
  {
    name: "莫兰迪色系",
    price: 328,
    gelCodes: ["CHANEL-08", "DIOR-15"],
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=morandi%20color%20palette%20nails%20muted%20earth%20tones%20elegant%20manicure%20photography&image_size=square_hd",
    ],
  },
];

async function main() {
  console.log("开始生成示例数据...");

  await prisma.reminder.deleteMany({});
  await prisma.serviceRecord.deleteMany({});
  await prisma.customer.deleteMany({});

  const createdCustomers = [];

  for (const customer of sampleCustomers) {
    const created = await prisma.customer.create({
      data: {
        name: customer.name,
        phone: customer.phone,
        allergyNote: customer.allergyNote,
      },
    });
    createdCustomers.push(created);
    console.log(`创建顾客: ${customer.name}`);
  }

  const serviceRecords = [];

  for (let i = 0; i < 25; i++) {
    const customerIndex = i % createdCustomers.length;
    const customer = createdCustomers[customerIndex];
    const styleIndex = i % nailStyles.length;
    const style = nailStyles[styleIndex];

    const daysAgo = Math.floor(Math.random() * 120);
    const serviceDate = subDays(new Date(), daysAgo);

    const service = await prisma.serviceRecord.create({
      data: {
        customerId: customer.id,
        styleName: style.name,
        styleImagesJson: JSON.stringify(style.images),
        gelPolishCodesJson: JSON.stringify(style.gelCodes),
        price: style.price,
        serviceDate: serviceDate,
        notes: i % 3 === 0 ? "顾客很喜欢这个款式，下次可能还会做类似的" : null,
      },
    });
    serviceRecords.push({ ...service, customer });

    if (daysAgo >= 25 && daysAgo <= 35) {
      const reminderDate = addDays(serviceDate, 30);
      await prisma.reminder.create({
        data: {
          customerId: customer.id,
          serviceRecordId: service.id,
          type: "REPURCHASE",
          scheduledDate: reminderDate,
          status:
            daysAgo >= 32
              ? "PENDING"
              : daysAgo >= 28
              ? "IN_PROGRESS"
              : "COMPLETED",
          notes: "30天复购提醒",
        },
      });
    }
  }

  const today = new Date();
  const urgentCustomer = createdCustomers[0];
  await prisma.reminder.create({
    data: {
      customerId: urgentCustomer.id,
      type: "FOLLOW_UP",
      scheduledDate: today,
      status: "PENDING",
      notes: "今天需要回访，询问最近美甲情况",
    },
  });

  const overdueCustomer = createdCustomers[1];
  await prisma.reminder.create({
    data: {
      customerId: overdueCustomer.id,
      type: "REPURCHASE",
      scheduledDate: subDays(today, 5),
      status: "PENDING",
      notes: "已逾期，需要尽快联系",
    },
  });

  console.log("示例数据生成完成！");
  console.log("");
  console.log("📊 数据概览:");
  console.log(`  - 顾客数量: ${createdCustomers.length}`);
  console.log(`  - 服务记录: ${serviceRecords.length}`);
  console.log("");
  console.log("👥 顾客列表:");
  for (const c of createdCustomers) {
    const services = serviceRecords.filter((s) => s.customerId === c.id);
    console.log(`  - ${c.name} (${c.phone}): ${services.length} 次服务`);
  }
  console.log("");
  console.log("✅ 数据库初始化完成！");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
