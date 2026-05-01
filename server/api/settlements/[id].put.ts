import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
    const { status, operatorName } = body
    
    const settlement = await prisma.settlement.findUnique({
      where: { id }
    })
    
    if (!settlement) {
      return {
        success: false,
        error: '结算单不存在'
      }
    }
    
    const updateData: any = {
      status
    }
    
    if (status === 'PAID' || status === 'CONFIRMED') {
      updateData.settlementTime = new Date()
    }
    
    if (operatorName) {
      updateData.operatorName = operatorName
    }
    
    const updatedSettlement = await prisma.settlement.update({
      where: { id },
      data: updateData,
      include: {
        weighingRecord: {
          include: {
            category: true
          }
        }
      }
    })
    
    return {
      success: true,
      data: updatedSettlement,
      message: '结算单状态更新成功'
    }
  } catch (error) {
    console.error('Error updating settlement:', error)
    return {
      success: false,
      error: '更新结算单失败'
    }
  }
})
