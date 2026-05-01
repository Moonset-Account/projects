import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  
  try {
    const body = await readBody(event)
    
    const updateData: any = {
      ...body,
      updatedAt: new Date()
    }
    
    if (body.status === 'COMPLETED' && !body.completedAt) {
      updateData.completedAt = new Date()
    }
    
    if (body.status === 'PICKED_UP' && !body.pickedUpAt) {
      updateData.pickedUpAt = new Date()
    }
    
    const order = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        notifications: true
      }
    })
    
    return { success: true, data: order }
  } catch (error) {
    console.error('更新订单失败:', error)
    return { success: false, error: '更新订单失败' }
  }
})
