import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const orderId = query.orderId as string

  let where: any = {}

  if (orderId) {
    where.orderId = orderId
  }

  try {
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { sentAt: 'desc' },
      include: {
        order: true
      }
    })
    return { success: true, data: notifications }
  } catch (error) {
    return { success: false, error: '获取通知列表失败' }
  }
})
