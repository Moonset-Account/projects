import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const {
      categoryId,
      priceConfigId,
      vehicleNo,
      driverName,
      tareWeight,
      grossWeight,
      unitPrice,
      operatorName,
      notes
    } = body
    
    const netWeight = Math.max(0, grossWeight - tareWeight)
    const totalAmount = netWeight * unitPrice
    
    let rebateAmount = 0
    if (priceConfigId) {
      const priceConfig = await prisma.priceConfig.findUnique({
        where: { id: priceConfigId },
        include: { rebateRules: true }
      })
      
      if (priceConfig && priceConfig.rebateRules) {
        for (const rule of priceConfig.rebateRules) {
          const isInRange = netWeight >= rule.minWeight && 
            (rule.maxWeight === null || netWeight < rule.maxWeight)
          
          if (isInRange) {
            if (rule.rebateType === 'per_kg') {
              rebateAmount = netWeight * rule.rebateAmount.toNumber()
            } else {
              rebateAmount = rule.rebateAmount.toNumber()
            }
            break
          }
        }
      }
    }
    
    const finalAmount = totalAmount + rebateAmount
    
    const recordNo = `W${Date.now().toString().slice(-10)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
    
    const record = await prisma.weighingRecord.create({
      data: {
        recordNo,
        categoryId,
        priceConfigId,
        vehicleNo,
        driverName,
        tareWeight,
        grossWeight,
        netWeight,
        unitPrice,
        totalAmount,
        rebateAmount,
        finalAmount,
        operatorName,
        notes,
        status: 'completed'
      },
      include: {
        category: true
      }
    })
    
    return {
      success: true,
      data: record,
      message: '过磅记录创建成功'
    }
  } catch (error) {
    console.error('Error creating weighing record:', error)
    return {
      success: false,
      error: '创建过磅记录失败'
    }
  }
})
