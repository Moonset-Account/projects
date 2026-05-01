import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { orderId, newPosition } = body
    
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    })
    
    if (!order) {
      return { success: false, error: '订单不存在' }
    }
    
    const oldPosition = order.queuePosition
    
    if (oldPosition === newPosition) {
      return { success: true, data: order }
    }
    
    if (newPosition < oldPosition) {
      await prisma.order.updateMany({
        where: {
          queuePosition: {
            gte: newPosition,
            lt: oldPosition
          }
        },
        data: {
          queuePosition: {
            increment: 1
          }
        }
      })
    } else {
      await prisma.order.updateMany({
        where: {
          queuePosition: {
            gt: oldPosition,
            lte: newPosition
          }
        },
        data: {
          queuePosition: {
            decrement: 1
          }
        }
      })
    }
    
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        queuePosition: newPosition,
        updatedAt: new Date()
      },
      include: {
        notifications: true
      }
    })
    
    return { success: true, data: updatedOrder }
  } catch (error) {
    console.error('重新排序订单失败:', error)
    return { success: false, error: '重新排序订单失败' }
  }
})
