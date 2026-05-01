import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = query.status as string
  const search = query.search as string

  let where: any = {}

  if (status) {
    where.status = status
  }

  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { customerName: { contains: search, mode: 'insensitive' } },
      { customerPhone: { contains: search, mode: 'insensitive' } }
    ]
  }

  try {
    const orders = await prisma.order.findMany({
      where,
      orderBy: [
        { queuePosition: 'asc' },
        { createdAt: 'asc' }
      ],
      include: {
        notifications: true
      }
    })
    return { success: true, data: orders }
  } catch (error) {
    return { success: false, error: '获取订单列表失败' }
  }
})
