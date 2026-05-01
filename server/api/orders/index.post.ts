import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    const maxPosition = await prisma.order.aggregate({
      _max: { queuePosition: true }
    })
    
    const nextPosition = (maxPosition._max.queuePosition || 0) + 1
    
    const date = new Date()
    const year = date.getFullYear().toString().slice(-2)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const orderNumber = `PS${year}${month}${day}${random}`
    
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        width: parseFloat(body.width),
        height: parseFloat(body.height),
        unit: body.unit || 'mm',
        quantity: parseInt(body.quantity) || 1,
        material: body.material,
        processTags: body.processTags || [],
        isUrgent: body.isUrgent || false,
        priority: body.priority || 'NORMAL',
        status: 'PENDING',
        queuePosition: nextPosition,
        notes: body.notes
      },
      include: {
        notifications: true
      }
    })
    
    return { success: true, data: order }
  } catch (error) {
    console.error('创建订单失败:', error)
    return { success: false, error: '创建订单失败' }
  }
})
