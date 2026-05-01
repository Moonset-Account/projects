import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    const notification = await prisma.notification.create({
      data: {
        orderId: body.orderId,
        type: body.type,
        method: body.method,
        recipient: body.recipient,
        message: body.message,
        isDelivered: body.isDelivered || false
      },
      include: {
        order: true
      }
    })
    
    return { success: true, data: notification }
  } catch (error) {
    console.error('创建通知失败:', error)
    return { success: false, error: '创建通知失败' }
  }
})
