import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function setTime(date: Date, hours: number, minutes: number = 0): Date {
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

async function main() {
  console.log('Seeding database...');

  await prisma.invoice.deleteMany();
  await prisma.timeEntry.deleteMany();
  await prisma.project.deleteMany();
  await prisma.client.deleteMany();

  const projects = await prisma.project.createManyAndReturn({
    data: [
      {
        name: '电商平台重构',
        color: '#3B82F6',
        hourlyRate: 150.0,
        description: '为某知名品牌重构其电商平台，包括前端UI和后端API',
      },
      {
        name: '企业管理系统',
        color: '#10B981',
        hourlyRate: 180.0,
        description: '为中小企业开发的综合管理系统，包含CRM、项目管理等模块',
      },
      {
        name: '移动应用开发',
        color: '#F59E0B',
        hourlyRate: 200.0,
        description: '开发一款健康追踪移动应用，支持iOS和Android平台',
      },
    ],
  });

  const clients = await prisma.client.createManyAndReturn({
    data: [
      {
        name: '科技创新有限公司',
        email: 'contact@techcorp.com',
        phone: '+86 138 0000 0001',
        address: '北京市海淀区中关村大街1号',
        taxId: '91110000MA007G0123',
        paymentTerms: 30,
      },
      {
        name: '未来企业咨询',
        email: 'info@futureconsult.com',
        phone: '+86 138 0000 0002',
        address: '上海市浦东新区陆家嘴金融中心88号',
        taxId: '91310000MA1H7G4567',
        paymentTerms: 45,
      },
      {
        name: '健康生活科技',
        email: 'hello@healthylife.com',
        phone: '+86 138 0000 0003',
        address: '广州市天河区珠江新城华夏路30号',
        taxId: '91440000MA59K78901',
        paymentTerms: 15,
      },
    ],
  });

  const today = new Date();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const lastWeek = addDays(today, -7);
  const lastWeekMinus1 = addDays(lastWeek, -1);
  const lastMonth = addMonths(today, -1);

  await prisma.timeEntry.createMany({
    data: [
      {
        projectId: projects[0].id,
        startTime: setTime(today, 9),
        endTime: setTime(today, 12, 30),
        duration: 210,
        notes: '完成首页UI重构和响应式设计',
      },
      {
        projectId: projects[0].id,
        startTime: setTime(today, 14),
        endTime: setTime(today, 17, 45),
        duration: 225,
        notes: '优化商品详情页的加载性能',
      },
      {
        projectId: projects[1].id,
        startTime: setTime(yesterday, 9, 30),
        endTime: setTime(yesterday, 12),
        duration: 150,
        notes: '开发CRM模块的客户管理功能',
      },
      {
        projectId: projects[1].id,
        startTime: setTime(yesterday, 13, 30),
        endTime: setTime(yesterday, 18),
        duration: 270,
        notes: '完成项目进度追踪功能的开发',
      },
      {
        projectId: projects[2].id,
        startTime: setTime(twoDaysAgo, 10),
        endTime: setTime(twoDaysAgo, 16),
        duration: 360,
        notes: '开发健康数据统计和图表展示功能',
      },
      {
        projectId: projects[0].id,
        startTime: setTime(lastWeek, 9),
        endTime: setTime(lastWeek, 17),
        duration: 480,
        notes: '电商平台API接口开发和测试',
      },
      {
        projectId: projects[1].id,
        startTime: setTime(lastWeekMinus1, 10),
        endTime: setTime(lastWeekMinus1, 18),
        duration: 480,
        notes: '企业管理系统的数据库设计和优化',
      },
    ],
  });

  await prisma.invoice.createMany({
    data: [
      {
        invoiceNumber: 'INV-2026-0001',
        clientId: clients[0].id,
        projectId: projects[0].id,
        issueDate: lastMonth,
        dueDate: addDays(lastMonth, 30),
        amount: 15000.0,
        status: 'PAID',
        paymentDate: addDays(lastMonth, 25),
        notes: '电商平台重构第一阶段款项',
      },
      {
        invoiceNumber: 'INV-2026-0002',
        clientId: clients[0].id,
        projectId: projects[0].id,
        issueDate: addDays(today, -10),
        dueDate: addDays(today, 20),
        amount: 22500.0,
        status: 'SENT',
        notes: '电商平台重构第二阶段款项',
      },
      {
        invoiceNumber: 'INV-2026-0003',
        clientId: clients[1].id,
        projectId: projects[1].id,
        issueDate: addDays(today, -60),
        dueDate: addDays(today, -15),
        amount: 36000.0,
        status: 'OVERDUE',
        notes: '企业管理系统第一期款项（已逾期）',
      },
      {
        invoiceNumber: 'INV-2026-0004',
        clientId: clients[2].id,
        projectId: projects[2].id,
        issueDate: addDays(today, -5),
        dueDate: addDays(today, 10),
        amount: 24000.0,
        status: 'SENT',
        notes: '移动应用开发第一阶段款项',
      },
      {
        invoiceNumber: 'INV-2026-0005',
        clientId: clients[1].id,
        projectId: projects[1].id,
        issueDate: today,
        dueDate: addDays(today, 45),
        amount: 18000.0,
        status: 'DRAFT',
        notes: '企业管理系统第二期款项（草稿）',
      },
    ],
  });

  console.log('Database seeded successfully!');
  console.log(`Created ${projects.length} projects`);
  console.log(`Created ${clients.length} clients`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
