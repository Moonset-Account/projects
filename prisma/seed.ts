import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding...");

  const client = await prisma.client.upsert({
    where: { email: "zhangming@example.com" },
    update: {},
    create: {
      name: "张明",
      gender: "男",
      birthDate: new Date("1992-06-15"),
      phone: "13800138001",
      email: "zhangming@example.com",
      notes: "初级健身爱好者，希望减脂增肌",
    },
  });

  const measurements = [
    {
      weight: 85.5,
      height: 178,
      bodyFat: 28.5,
      muscleMass: 32.4,
      bmi: 26.9,
      waist: 98,
      hip: 102,
      chest: 105,
      shoulder: 120,
      armLeft: 34,
      armRight: 34.5,
      thighLeft: 62,
      thighRight: 62.5,
      calfLeft: 38,
      calfRight: 38.5,
      restingHR: 78,
      bloodPressureSystolic: 135,
      bloodPressureDiastolic: 88,
      flexibility: 8,
      endurance: 3,
      strengthUpper: 4,
      strengthLower: 3,
      notes: "初始体测，体脂偏高",
      measuredAt: new Date("2025-01-15"),
    },
    {
      weight: 83.2,
      height: 178,
      bodyFat: 26.8,
      muscleMass: 33.1,
      bmi: 26.2,
      waist: 95,
      hip: 100,
      chest: 104,
      shoulder: 119,
      armLeft: 33.5,
      armRight: 34,
      thighLeft: 61,
      thighRight: 61.5,
      calfLeft: 37.5,
      calfRight: 38,
      restingHR: 75,
      bloodPressureSystolic: 130,
      bloodPressureDiastolic: 85,
      flexibility: 10,
      endurance: 4,
      strengthUpper: 5,
      strengthLower: 4,
      notes: "4周后复测，体脂下降明显",
      measuredAt: new Date("2025-02-15"),
    },
    {
      weight: 81.0,
      height: 178,
      bodyFat: 24.5,
      muscleMass: 34.2,
      bmi: 25.5,
      waist: 92,
      hip: 98,
      chest: 103,
      shoulder: 118,
      armLeft: 33,
      armRight: 33.5,
      thighLeft: 60,
      thighRight: 60.5,
      calfLeft: 37,
      calfRight: 37.5,
      restingHR: 72,
      bloodPressureSystolic: 128,
      bloodPressureDiastolic: 82,
      flexibility: 12,
      endurance: 5,
      strengthUpper: 6,
      strengthLower: 5,
      notes: "8周后复测，肌肉量增加",
      measuredAt: new Date("2025-03-15"),
    },
    {
      weight: 79.5,
      height: 178,
      bodyFat: 22.8,
      muscleMass: 35.0,
      bmi: 25.0,
      waist: 89,
      hip: 96,
      chest: 102,
      shoulder: 117,
      armLeft: 32.5,
      armRight: 33,
      thighLeft: 59,
      thighRight: 59.5,
      calfLeft: 36.5,
      calfRight: 37,
      restingHR: 68,
      bloodPressureSystolic: 125,
      bloodPressureDiastolic: 80,
      flexibility: 14,
      endurance: 6,
      strengthUpper: 7,
      strengthLower: 6,
      notes: "12周后复测，已达理想体重",
      measuredAt: new Date("2025-04-15"),
    },
  ];

  for (const m of measurements) {
    await prisma.bodyMeasurement.create({
      data: {
        clientId: client.id,
        ...m,
      },
    });
  }

  const course = await prisma.course.create({
    data: {
      clientId: client.id,
      name: "减脂增肌私教课程",
      totalSessions: 48,
      usedSessions: 32,
      price: 19200,
      startDate: new Date("2025-01-15"),
      endDate: new Date("2025-12-15"),
      isActive: true,
      notes: "每周3次，每次1小时",
    },
  });

  const usageDates = [
    "2025-01-16", "2025-01-18", "2025-01-20",
    "2025-01-23", "2025-01-25", "2025-01-27",
    "2025-01-30", "2025-02-01", "2025-02-03",
    "2025-02-06", "2025-02-08", "2025-02-10",
    "2025-02-13", "2025-02-15", "2025-02-17",
    "2025-02-20", "2025-02-22", "2025-02-24",
    "2025-02-27", "2025-03-01", "2025-03-03",
    "2025-03-06", "2025-03-08", "2025-03-10",
    "2025-03-13", "2025-03-15", "2025-03-17",
    "2025-03-20", "2025-03-22", "2025-03-24",
    "2025-03-27", "2025-03-29", "2025-03-31",
  ];

  for (const date of usageDates) {
    await prisma.courseUsage.create({
      data: {
        courseId: course.id,
        usedAt: new Date(date),
      },
    });
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
