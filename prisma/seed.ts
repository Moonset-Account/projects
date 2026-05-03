import { PrismaClient, Prisma } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 清空现有数据
  await prisma.deductionItem.deleteMany()
  await prisma.deductionLog.deleteMany()
  await prisma.supplyPackageItem.deleteMany()
  await prisma.supplyBatch.deleteMany()
  await prisma.supply.deleteMany()
  await prisma.supplyPackage.deleteMany()
  await prisma.appointment.deleteMany()
  await prisma.doctor.deleteMany()
  await prisma.chair.deleteMany()
  await prisma.patient.deleteMany()
  await prisma.treatment.deleteMany()

  // 创建医生
  const doctors = await prisma.doctor.createManyAndReturn({
    data: [
      { name: '张明医生', title: '主任医师', specialty: '口腔种植', color: '#3B82F6' },
      { name: '李华医生', title: '副主任医师', specialty: '口腔正畸', color: '#8B5CF6' },
      { name: '王芳医生', title: '主治医师', specialty: '口腔修复', color: '#EC4899' },
      { name: '刘强医生', title: '住院医师', specialty: '牙周病', color: '#10B981' },
    ],
  })

  // 创建椅位
  const chairs = await prisma.chair.createManyAndReturn({
    data: [
      { name: '椅位 1', room: '治疗室 A', position: 1 },
      { name: '椅位 2', room: '治疗室 A', position: 2 },
      { name: '椅位 3', room: '治疗室 B', position: 1 },
      { name: '椅位 4', room: '治疗室 B', position: 2 },
      { name: '椅位 5', room: 'VIP室', position: 1 },
    ],
  })

  // 创建患者
  const patients = await prisma.patient.createManyAndReturn({
    data: [
      { name: '王小明', phone: '13800138001', age: 35, gender: '男' },
      { name: '李小红', phone: '13800138002', age: 28, gender: '女' },
      { name: '张伟', phone: '13800138003', age: 45, gender: '男' },
      { name: '刘芳', phone: '13800138004', age: 52, gender: '女' },
      { name: '陈明', phone: '13800138005', age: 22, gender: '男' },
      { name: '赵丽', phone: '13800138006', age: 38, gender: '女' },
    ],
  })

  // 创建治疗项目
  const treatments = await prisma.treatment.createManyAndReturn({
    data: [
      { name: '常规检查', code: 'CP001', duration: 30, price: new Prisma.Decimal(50), color: '#60A5FA' },
      { name: '洗牙', code: 'CP002', duration: 45, price: new Prisma.Decimal(200), color: '#34D399' },
      { name: '补牙', code: 'CP003', duration: 60, price: new Prisma.Decimal(350), color: '#F59E0B' },
      { name: '根管治疗', code: 'CP004', duration: 90, price: new Prisma.Decimal(800), color: '#EF4444' },
      { name: '拔牙', code: 'CP005', duration: 45, price: new Prisma.Decimal(300), color: '#8B5CF6' },
      { name: '种植牙', code: 'CP006', duration: 120, price: new Prisma.Decimal(8000), color: '#EC4899' },
      { name: '正畸初诊', code: 'CP007', duration: 60, price: new Prisma.Decimal(500), color: '#14B8A6' },
    ],
  })

  // 创建耗材
  const supplies = await prisma.supply.createManyAndReturn({
    data: [
      { name: '一次性口腔检查盘', code: 'MS001', unit: '套', threshold: 50 },
      { name: '高速手机车针', code: 'MS002', unit: '支', threshold: 30 },
      { name: '低速手机车针', code: 'MS003', unit: '支', threshold: 20 },
      { name: '一次性手套', code: 'MS004', unit: '盒', threshold: 100 },
      { name: '一次性口罩', code: 'MS005', unit: '盒', threshold: 80 },
      { name: '复合树脂充填材料', code: 'MS006', unit: '支', threshold: 10 },
      { name: '根管封闭剂', code: 'MS007', unit: '盒', threshold: 5 },
      { name: '拔髓针', code: 'MS008', unit: '支', threshold: 15 },
      { name: '止血海绵', code: 'MS009', unit: '片', threshold: 40 },
      { name: '麻醉注射针头', code: 'MS010', unit: '支', threshold: 60 },
    ],
  })

  // 创建耗材批次
  await prisma.supplyBatch.createMany({
    data: [
      { supplyId: supplies[0].id, batchNo: 'B20260101', quantity: 80, price: new Prisma.Decimal(15) },
      { supplyId: supplies[1].id, batchNo: 'B20260102', quantity: 25, price: new Prisma.Decimal(80) },
      { supplyId: supplies[2].id, batchNo: 'B20260103', quantity: 15, price: new Prisma.Decimal(60) },
      { supplyId: supplies[3].id, batchNo: 'B20260104', quantity: 200, price: new Prisma.Decimal(25) },
      { supplyId: supplies[4].id, batchNo: 'B20260105', quantity: 50, price: new Prisma.Decimal(30) },
      { supplyId: supplies[5].id, batchNo: 'B20260106', quantity: 5, price: new Prisma.Decimal(200) },
      { supplyId: supplies[6].id, batchNo: 'B20260107', quantity: 3, price: new Prisma.Decimal(350) },
      { supplyId: supplies[7].id, batchNo: 'B20260108', quantity: 10, price: new Prisma.Decimal(45) },
      { supplyId: supplies[8].id, batchNo: 'B20260109', quantity: 60, price: new Prisma.Decimal(5) },
      { supplyId: supplies[9].id, batchNo: 'B20260110', quantity: 80, price: new Prisma.Decimal(10) },
    ],
  })

  // 创建耗材套餐
  const examPackage = await prisma.supplyPackage.create({
    data: {
      name: '常规检查套餐',
      description: '口腔常规检查所需耗材',
      items: {
        create: [
          { supplyId: supplies[0].id, quantity: 1 },
          { supplyId: supplies[3].id, quantity: 1 },
          { supplyId: supplies[4].id, quantity: 1 },
        ],
      },
    },
  })

  const fillingPackage = await prisma.supplyPackage.create({
    data: {
      name: '补牙套餐',
      description: '复合树脂补牙所需耗材',
      treatmentId: treatments[2].id,
      items: {
        create: [
          { supplyId: supplies[0].id, quantity: 1 },
          { supplyId: supplies[1].id, quantity: 1 },
          { supplyId: supplies[3].id, quantity: 1 },
          { supplyId: supplies[5].id, quantity: 1 },
        ],
      },
    },
  })

  const rootCanalPackage = await prisma.supplyPackage.create({
    data: {
      name: '根管治疗套餐',
      description: '根管治疗所需耗材',
      treatmentId: treatments[3].id,
      items: {
        create: [
          { supplyId: supplies[0].id, quantity: 1 },
          { supplyId: supplies[2].id, quantity: 1 },
          { supplyId: supplies[3].id, quantity: 1 },
          { supplyId: supplies[6].id, quantity: 1 },
          { supplyId: supplies[7].id, quantity: 1 },
        ],
      },
    },
  })

  const extractionPackage = await prisma.supplyPackage.create({
    data: {
      name: '拔牙套餐',
      description: '拔牙所需耗材',
      treatmentId: treatments[4].id,
      items: {
        create: [
          { supplyId: supplies[0].id, quantity: 1 },
          { supplyId: supplies[2].id, quantity: 1 },
          { supplyId: supplies[3].id, quantity: 1 },
          { supplyId: supplies[8].id, quantity: 2 },
          { supplyId: supplies[9].id, quantity: 1 },
        ],
      },
    },
  })

  // 创建预约
  const today = new Date()
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)

  // 今天的预约
  await prisma.appointment.createMany({
    data: [
      {
        date: today,
        startTime: new Date(today.setHours(9, 0, 0, 0)),
        endTime: new Date(today.setHours(9, 30, 0, 0)),
        status: 'completed',
        doctorId: doctors[0].id,
        chairId: chairs[0].id,
        patientId: patients[0].id,
        treatmentId: treatments[0].id,
      },
      {
        date: today,
        startTime: new Date(today.setHours(9, 0, 0, 0)),
        endTime: new Date(today.setHours(9, 45, 0, 0)),
        status: 'in-progress',
        doctorId: doctors[1].id,
        chairId: chairs[1].id,
        patientId: patients[1].id,
        treatmentId: treatments[1].id,
      },
      {
        date: today,
        startTime: new Date(today.setHours(10, 0, 0, 0)),
        endTime: new Date(today.setHours(11, 0, 0, 0)),
        status: 'waiting',
        doctorId: doctors[0].id,
        chairId: chairs[0].id,
        patientId: patients[2].id,
        treatmentId: treatments[2].id,
      },
      {
        date: today,
        startTime: new Date(today.setHours(10, 0, 0, 0)),
        endTime: new Date(today.setHours(10, 45, 0, 0)),
        status: 'waiting',
        doctorId: doctors[2].id,
        chairId: chairs[2].id,
        patientId: patients[3].id,
        treatmentId: treatments[4].id,
      },
      {
        date: today,
        startTime: new Date(today.setHours(11, 30, 0, 0)),
        endTime: new Date(today.setHours(13, 0, 0, 0)),
        status: 'scheduled',
        doctorId: doctors[0].id,
        chairId: chairs[4].id,
        patientId: patients[4].id,
        treatmentId: treatments[5].id,
      },
      {
        date: today,
        startTime: new Date(today.setHours(14, 0, 0, 0)),
        endTime: new Date(today.setHours(15, 30, 0, 0)),
        status: 'scheduled',
        doctorId: doctors[1].id,
        chairId: chairs[1].id,
        patientId: patients[5].id,
        treatmentId: treatments[3].id,
      },
    ],
  })

  // 明天的预约
  await prisma.appointment.createMany({
    data: [
      {
        date: tomorrow,
        startTime: new Date(tomorrow.setHours(9, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(9, 30, 0, 0)),
        status: 'scheduled',
        doctorId: doctors[3].id,
        chairId: chairs[3].id,
        patientId: patients[0].id,
        treatmentId: treatments[0].id,
      },
      {
        date: tomorrow,
        startTime: new Date(tomorrow.setHours(9, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(10, 0, 0, 0)),
        status: 'scheduled',
        doctorId: doctors[0].id,
        chairId: chairs[0].id,
        patientId: patients[1].id,
        treatmentId: treatments[2].id,
      },
      {
        date: tomorrow,
        startTime: new Date(tomorrow.setHours(10, 30, 0, 0)),
        endTime: new Date(tomorrow.setHours(11, 30, 0, 0)),
        status: 'scheduled',
        doctorId: doctors[2].id,
        chairId: chairs[2].id,
        patientId: patients[2].id,
        treatmentId: treatments[6].id,
      },
    ],
  })

  console.log('Seeding completed.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
