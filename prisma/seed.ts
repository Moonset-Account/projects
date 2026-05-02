import { PrismaClient, OrderStatus, ProductionPhase } from '@prisma/client'
import { addDays, addMonths, startOfMonth } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
  // 清空现有数据
  await prisma.deliverable.deleteMany()
  await prisma.phase.deleteMany()
  await prisma.order.deleteMany()
  await prisma.package.deleteMany()

  // 创建套餐
  const packages = await prisma.package.createManyAndReturn({
    data: [
      {
        name: '基础人像套餐',
        description: '包含 2 小时拍摄，10 张精修照片',
        price: 800,
      },
      {
        name: '高级人像套餐',
        description: '包含 4 小时拍摄，20 张精修照片，服装造型',
        price: 1500,
      },
      {
        name: '婚礼跟拍',
        description: '全天婚礼跟拍，50 张精修照片，视频花絮',
        price: 5000,
      },
      {
        name: '商业产品摄影',
        description: '产品拍摄，背景处理，30 张精修照片',
        price: 2000,
      },
      {
        name: '活动记录',
        description: '活动现场拍摄，40 张精修照片，快速交付',
        price: 1200,
      },
    ],
  })

  // 获取当前月份的开始
  const today = new Date()
  const currentMonthStart = startOfMonth(today)

  // 创建订单
  const ordersData = [
    {
      clientName: '张明',
      clientPhone: '13800138001',
      clientEmail: 'zhangming@example.com',
      shootDate: addDays(currentMonthStart, 5),
      shootLocation: '北京 798 艺术区',
      packageId: packages[0].id,
      depositAmount: 400,
      depositPaid: true,
      contractFileName: '张明人像摄影合同.pdf',
      notes: '客户希望拍摄文艺风格的个人写真，准备了 3 套服装',
      status: OrderStatus.IN_PRODUCTION,
      currentPhase: ProductionPhase.POST_PRODUCTION,
      progressPercent: 60,
      totalPaid: 400,
    },
    {
      clientName: '李华 & 王芳',
      clientPhone: '13900139002',
      clientEmail: 'lihua@example.com',
      shootDate: addDays(currentMonthStart, 12),
      shootLocation: '三亚海棠湾',
      packageId: packages[2].id,
      depositAmount: 2500,
      depositPaid: true,
      contractFileName: '李华婚礼摄影合同.pdf',
      notes: '婚礼日期在 6 月份，需要提前沟通拍摄流程',
      status: OrderStatus.CONFIRMED,
      currentPhase: ProductionPhase.PRE_PRODUCTION,
      progressPercent: 15,
      totalPaid: 2500,
    },
    {
      clientName: '陈静',
      clientPhone: '13700137003',
      clientEmail: 'chenjing@example.com',
      shootDate: addDays(currentMonthStart, -3),
      shootLocation: '上海外滩',
      packageId: packages[1].id,
      depositAmount: 750,
      depositPaid: true,
      contractFileName: '陈静高级人像合同.pdf',
      notes: '客户要求黑白风格照片，需要特殊后期处理',
      status: OrderStatus.DELIVERED,
      currentPhase: ProductionPhase.DELIVERY,
      progressPercent: 90,
      deliveryUrl: 'https://example.com/deliveries/chenjing',
      clientConfirmed: false,
      totalPaid: 750,
      paymentDueDate: addDays(today, 7),
    },
    {
      clientName: '创新科技公司',
      clientPhone: '13600136004',
      clientEmail: 'marketing@innovtech.com',
      shootDate: addDays(currentMonthStart, 20),
      shootLocation: '公司摄影棚',
      packageId: packages[3].id,
      depositAmount: 1000,
      depositPaid: false,
      contractFileName: null,
      notes: '新产品发布，需要拍摄 50 件产品，背景要求白色',
      status: OrderStatus.PENDING,
      currentPhase: ProductionPhase.BOOKED,
      progressPercent: 0,
      totalPaid: 0,
    },
    {
      clientName: '王强',
      clientPhone: '13500135005',
      clientEmail: 'wangqiang@example.com',
      shootDate: addDays(currentMonthStart, -10),
      shootLocation: '广州白云山',
      packageId: packages[0].id,
      depositAmount: 400,
      depositPaid: true,
      contractFileName: '王强人像素材合同.pdf',
      notes: '已完成拍摄和后期，客户已确认收货',
      status: OrderStatus.COMPLETED,
      currentPhase: ProductionPhase.COMPLETED,
      progressPercent: 100,
      deliveryUrl: 'https://example.com/deliveries/wangqiang',
      clientConfirmed: true,
      totalPaid: 800,
    },
    {
      clientName: '赵雪',
      clientPhone: '13400134006',
      clientEmail: 'zhaoxue@example.com',
      shootDate: addDays(addMonths(currentMonthStart, 1), 8),
      shootLocation: '杭州西湖',
      packageId: packages[4].id,
      depositAmount: 600,
      depositPaid: true,
      contractFileName: '赵雪活动记录合同.pdf',
      notes: '公司周年庆活动，需要拍摄现场氛围和嘉宾',
      status: OrderStatus.CONFIRMED,
      currentPhase: ProductionPhase.PRE_PRODUCTION,
      progressPercent: 10,
      totalPaid: 600,
    },
  ]

  // 为每个订单创建阶段
  for (const orderData of ordersData) {
    const order = await prisma.order.create({
      data: orderData,
    })

    // 为订单创建所有阶段
    const phases = Object.values(ProductionPhase).map((phaseName) => {
      let isActive = false
      let startedAt: Date | null = null
      let completedAt: Date | null = null

      const phaseOrder = [
        ProductionPhase.BOOKED,
        ProductionPhase.PRE_PRODUCTION,
        ProductionPhase.SHOOT_DAY,
        ProductionPhase.POST_PRODUCTION,
        ProductionPhase.REVIEW,
        ProductionPhase.DELIVERY,
        ProductionPhase.COMPLETED,
      ]

      const currentIndex = phaseOrder.indexOf(order.currentPhase)
      const phaseIndex = phaseOrder.indexOf(phaseName)

      if (phaseIndex < currentIndex) {
        // 已完成的阶段
        completedAt = addDays(order.shootDate, phaseIndex * 2)
        startedAt = addDays(completedAt, -1)
      } else if (phaseIndex === currentIndex) {
        // 当前阶段
        isActive = true
        startedAt = addDays(order.shootDate, phaseIndex * 2)
      }

      return {
        name: phaseName,
        orderId: order.id,
        isActive,
        startedAt,
        completedAt,
      }
    })

    await prisma.phase.createMany({
      data: phases,
    })

    // 为已交付的订单创建交付物
    if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.COMPLETED) {
      await prisma.deliverable.createMany({
        data: [
          {
            name: '精修照片集',
            orderId: order.id,
            url: order.deliveryUrl,
            description: '包含所有精修照片的压缩包',
            isDelivered: true,
            deliveredAt: order.status === OrderStatus.COMPLETED ? addDays(order.shootDate, 14) : null,
            clientReviewed: order.clientConfirmed,
          },
          {
            name: '原片素材',
            orderId: order.id,
            url: order.deliveryUrl ? `${order.deliveryUrl}/raw` : null,
            description: '所有拍摄的原始照片',
            isDelivered: order.status === OrderStatus.COMPLETED,
            deliveredAt: order.status === OrderStatus.COMPLETED ? addDays(order.shootDate, 14) : null,
            clientReviewed: order.clientConfirmed,
          },
        ],
      })
    }
  }

  console.log('✅ 种子数据创建完成!')
  console.log(`📦 创建了 ${packages.length} 个套餐`)
  console.log(`📋 创建了 ${ordersData.length} 个订单`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
