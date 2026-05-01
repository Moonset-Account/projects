import { PrismaClient, OrderStatus, Priority } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始播种示例数据...')

  const orders = [
    {
      orderNumber: 'PS2605010001',
      customerName: '张三',
      customerPhone: '13800138001',
      width: 210,
      height: 297,
      unit: 'mm',
      quantity: 100,
      material: '铜版纸',
      processTags: ['彩色印刷', '覆膜', '裁切'],
      isUrgent: false,
      priority: Priority.NORMAL,
      status: OrderStatus.PENDING,
      queuePosition: 1,
      notes: '宣传单页，需要当天完成'
    },
    {
      orderNumber: 'PS2605010002',
      customerName: '李四',
      customerPhone: '13800138002',
      width: 420,
      height: 594,
      unit: 'mm',
      quantity: 50,
      material: '相纸',
      processTags: ['彩色印刷', '过胶'],
      isUrgent: true,
      priority: Priority.URGENT,
      status: OrderStatus.PENDING,
      queuePosition: 2,
      notes: '加急订单，展会使用'
    },
    {
      orderNumber: 'PS2605010003',
      customerName: '王五',
      customerPhone: '13800138003',
      width: 210,
      height: 140,
      unit: 'mm',
      quantity: 500,
      material: '不干胶',
      processTags: ['彩色印刷', '模切'],
      isUrgent: false,
      priority: Priority.LOW,
      status: OrderStatus.IN_PRODUCTION,
      queuePosition: 3,
      notes: '产品标签'
    },
    {
      orderNumber: 'PS2605010004',
      customerName: '赵六',
      customerPhone: '13800138004',
      width: 210,
      height: 297,
      unit: 'mm',
      quantity: 200,
      material: '哑粉纸',
      processTags: ['黑白印刷', '骑马钉'],
      isUrgent: false,
      priority: Priority.NORMAL,
      status: OrderStatus.IN_PRODUCTION,
      queuePosition: 4,
      notes: '员工手册'
    },
    {
      orderNumber: 'PS2605010005',
      customerName: '孙七',
      customerPhone: '13800138005',
      width: 850,
      height: 1168,
      unit: 'mm',
      quantity: 10,
      material: '喷绘布',
      processTags: ['彩色喷绘', '裁切'],
      isUrgent: true,
      priority: Priority.HIGH,
      status: OrderStatus.COMPLETED,
      queuePosition: 5,
      notes: '户外广告牌'
    },
    {
      orderNumber: 'PS2605010006',
      customerName: '周八',
      customerPhone: '13800138006',
      width: 90,
      height: 54,
      unit: 'mm',
      quantity: 1000,
      material: '铜版纸',
      processTags: ['彩色印刷', '覆膜', '模切'],
      isUrgent: false,
      priority: Priority.NORMAL,
      status: OrderStatus.READY_FOR_PICKUP,
      queuePosition: 6,
      notes: '名片，圆角'
    },
    {
      orderNumber: 'PS2605010007',
      customerName: '吴九',
      customerPhone: '13800138007',
      width: 594,
      height: 841,
      unit: 'mm',
      quantity: 30,
      material: '灯箱布',
      processTags: ['彩色喷绘', '打孔'],
      isUrgent: false,
      priority: Priority.LOW,
      status: OrderStatus.READY_FOR_PICKUP,
      queuePosition: 7,
      notes: 'X展架画面'
    },
    {
      orderNumber: 'PS2605010008',
      customerName: '郑十',
      customerPhone: '13800138008',
      width: 210,
      height: 297,
      unit: 'mm',
      quantity: 50,
      material: '皮纹纸',
      processTags: ['彩色印刷', '胶装'],
      isUrgent: false,
      priority: Priority.NORMAL,
      status: OrderStatus.PICKED_UP,
      queuePosition: 8,
      notes: '投标书'
    }
  ]

  for (const order of orders) {
    const existing = await prisma.order.findUnique({
      where: { orderNumber: order.orderNumber }
    })
    
    if (!existing) {
      await prisma.order.create({
        data: order
      })
      console.log(`创建订单: ${order.orderNumber}`)
    } else {
      console.log(`订单已存在: ${order.orderNumber}`)
    }
  }

  console.log('示例数据播种完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
