import { PrismaClient, UserRole, BookingStatus, PowerStatus, TransactionType } from '@prisma/client';
import { addHours, startOfDay, endOfDay, subDays, addDays } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 创建管理员用户
  const admin = await prisma.user.upsert({
    where: { phone: '13800138000' },
    update: {},
    create: {
      name: '张经理',
      phone: '13800138000',
      email: 'admin@studyroom.com',
      role: UserRole.ADMIN,
      passwordHash: '$2b$10$placeholder',
      balance: 0,
    },
  });

  const manager = await prisma.user.upsert({
    where: { phone: '13800138001' },
    update: {},
    create: {
      name: '李店长',
      phone: '13800138001',
      email: 'manager@studyroom.com',
      role: UserRole.MANAGER,
      passwordHash: '$2b$10$placeholder',
      balance: 0,
    },
  });

  // 创建普通用户
  const usersData = [
    { name: '王小华', phone: '13900139001', balance: 200.00, email: 'xiaohua@example.com' },
    { name: '陈小明', phone: '13900139002', balance: 150.50, email: 'xiaoming@example.com' },
    { name: '刘小丽', phone: '13900139003', balance: 300.00, email: 'xiaoli@example.com' },
    { name: '赵小刚', phone: '13900139004', balance: 50.00, email: 'xiaogang@example.com' },
    { name: '孙小红', phone: '13900139005', balance: 500.00, email: 'xiaohong@example.com' },
  ];

  const users: { id: string; balance: number }[] = [];
  for (const userData of usersData) {
    const user = await prisma.user.upsert({
      where: { phone: userData.phone },
      update: {},
      create: {
        ...userData,
        role: UserRole.USER,
        passwordHash: '$2b$10$placeholder',
      },
    });
    users.push(user);
  }

  // 创建分区
  const sectionsData = [
    { name: 'VIP 区', color: '#f59e0b', description: '配备人体工学椅、独立充电口、免费茶饮' },
    { name: '安静区', color: '#3b82f6', description: '禁止交谈，适合深度工作学习' },
    { name: '讨论区', color: '#22c55e', description: '允许小声讨论，配备白板' },
    { name: '靠窗区', color: '#8b5cf6', description: '采光良好，视野开阔' },
  ];

  const sections = [];
  for (const sectionData of sectionsData) {
    const section = await prisma.section.upsert({
      where: { id: `section-${sectionData.name}` },
      update: {},
      create: {
        id: `section-${sectionData.name}`,
        ...sectionData,
      },
    });
    sections.push(section);
  }

  // 创建座位
  const seatsData: {
    sectionId: string;
    name: string;
    seatNumber: number;
    rowNumber: number;
    columnNumber: number;
    pricePerHour: number;
    powerStatus: PowerStatus;
  }[] = [];

  // VIP 区 - 第1排，6个座位，单价18元/小时
  for (let i = 1; i <= 6; i++) {
    seatsData.push({
      sectionId: sections[0].id,
      name: `V${i}`,
      seatNumber: i,
      rowNumber: 1,
      columnNumber: i,
      pricePerHour: 18,
      powerStatus: PowerStatus.OFF,
    });
  }

  // 安静区 - 3排，每排5个座位，单价12元/小时
  for (let row = 1; row <= 3; row++) {
    for (let col = 1; col <= 5; col++) {
      const seatNum = (row - 1) * 5 + col;
      seatsData.push({
        sectionId: sections[1].id,
        name: `A${seatNum}`,
        seatNumber: seatNum,
        rowNumber: row,
        columnNumber: col,
        pricePerHour: 12,
        powerStatus: PowerStatus.OFF,
      });
    }
  }

  // 讨论区 - 2排，每排6个座位，单价10元/小时
  for (let row = 1; row <= 2; row++) {
    for (let col = 1; col <= 6; col++) {
      const seatNum = (row - 1) * 6 + col;
      seatsData.push({
        sectionId: sections[2].id,
        name: `B${seatNum}`,
        seatNumber: seatNum,
        rowNumber: row,
        columnNumber: col,
        pricePerHour: 10,
        powerStatus: PowerStatus.OFF,
      });
    }
  }

  // 靠窗区 - 4个座位，单价15元/小时
  for (let i = 1; i <= 4; i++) {
    seatsData.push({
      sectionId: sections[3].id,
      name: `C${i}`,
      seatNumber: i,
      rowNumber: 1,
      columnNumber: i,
      pricePerHour: 15,
      powerStatus: PowerStatus.OFF,
    });
  }

  const createdSeats = [];
  for (const seatData of seatsData) {
    const seat = await prisma.seat.upsert({
      where: {
        sectionId_seatNumber: {
          sectionId: seatData.sectionId,
          seatNumber: seatData.seatNumber,
        },
      },
      update: {},
      create: {
        ...seatData,
        pricePerHour: seatData.pricePerHour,
      },
    });
    createdSeats.push(seat);
  }

  // 创建预订记录
  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterday = subDays(todayStart, 1);

  // 昨天的预订（已完成）
  for (let i = 0; i < 4; i++) {
    const user = users[i % users.length];
    const seat = createdSeats[i % createdSeats.length];
    const startTime = addHours(yesterday, 9 + i * 2);
    const endTime = addHours(startTime, 2);
    const hours = 2;
    const price = hours * seat.pricePerHour.toNumber();

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        seatId: seat.id,
        status: BookingStatus.COMPLETED,
        startTime,
        endTime,
        totalHours: hours,
        totalPrice: price,
        paidAmount: price,
        checkInTime: startTime,
        checkOutTime: endTime,
      },
    });

    // 创建交易记录
    await prisma.transaction.create({
      data: {
        userId: user.id,
        bookingId: booking.id,
        type: TransactionType.PAYMENT,
        amount: price,
        balanceBefore: user.balance + price,
        balanceAfter: user.balance,
        description: `预订座位 ${seat.name}`,
      },
    });
  }

  // 今天的预订
  const activeBookings = [];
  for (let i = 0; i < 5; i++) {
    const user = users[i % users.length];
    const seat = createdSeats[6 + i]; // 跳过前面几个座位
    const isActive = i < 3;
    const startTime = isActive ? addHours(todayStart, 10 + i) : addHours(todayStart, 14 + i);
    const endTime = addHours(startTime, 3);
    const hours = 3;
    const price = hours * seat.pricePerHour.toNumber();

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        seatId: seat.id,
        status: isActive ? BookingStatus.ACTIVE : BookingStatus.PENDING,
        startTime,
        endTime,
        totalHours: hours,
        totalPrice: price,
        paidAmount: isActive ? price : 0,
        checkInTime: isActive ? startTime : null,
      },
    });

    activeBookings.push({ booking, seat, user, price, isActive });

    if (isActive) {
      // 更新座位电源状态为 ON
      await prisma.seat.update({
        where: { id: seat.id },
        data: { powerStatus: PowerStatus.ON },
      });

      // 创建电源日志
      await prisma.powerLog.create({
        data: {
          seatId: seat.id,
          userId: user.id,
          bookingId: booking.id,
          status: PowerStatus.ON,
          reason: '用户签到，电源自动开启',
        },
      });

      // 创建交易记录
      await prisma.transaction.create({
        data: {
          userId: user.id,
          bookingId: booking.id,
          type: TransactionType.PAYMENT,
          amount: price,
          balanceBefore: user.balance + price,
          balanceAfter: user.balance,
          description: `预订座位 ${seat.name}`,
        },
      });
    }
  }

  // 创建一个异常断电记录
  const noShowSeat = createdSeats[0];
  const noShowUser = users[4];
  const noShowStartTime = addHours(todayStart, 9);
  const noShowEndTime = addHours(noShowStartTime, 4);

  const noShowBooking = await prisma.booking.create({
    data: {
      userId: noShowUser.id,
      seatId: noShowSeat.id,
      status: BookingStatus.NO_SHOW,
      startTime: noShowStartTime,
      endTime: noShowEndTime,
      totalHours: 4,
      totalPrice: 4 * noShowSeat.pricePerHour.toNumber(),
      paidAmount: 4 * noShowSeat.pricePerHour.toNumber(),
      powerCutReason: '用户预约后未到店，超时自动断电',
    },
  });

  // 创建异常断电记录
  await prisma.powerCutRecord.create({
    data: {
      bookingId: noShowBooking.id,
      reason: '用户预约后超过30分钟未到店，自动断电并标记为爽约',
      cutAt: addHours(noShowStartTime, 0.5),
    },
  });

  // 为部分用户添加充值记录
  for (let i = 0; i < 3; i++) {
    const user = users[i];
    const depositAmount = i === 0 ? 500 : i === 1 ? 300 : 200;

    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: TransactionType.DEPOSIT,
        amount: depositAmount,
        balanceBefore: user.balance - depositAmount,
        balanceAfter: user.balance,
        description: `余额充值 ${depositAmount} 元`,
      },
    });
  }

  // 创建一个退款记录
  const refundUser = users[1];
  await prisma.transaction.create({
    data: {
      userId: refundUser.id,
      type: TransactionType.REFUND,
      amount: 30,
      balanceBefore: refundUser.balance,
      balanceAfter: refundUser.balance + 30,
      description: '预订取消退款',
    },
  });

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
