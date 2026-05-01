import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  
  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        notifications: true
      }
    })
    
    if (!order) {
      return { success: false, error: '订单不存在' }
    }
    
    return { success: true, data: order }
  } catch (error) {
    return { success: false, error: '获取订单详情失败' }
  }
})
