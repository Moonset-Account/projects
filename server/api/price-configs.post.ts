import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { categoryId, basePrice, effectiveDate, rebateRules } = body
    
    const effectiveDateObj = new Date(effectiveDate)
    effectiveDateObj.setHours(0, 0, 0, 0)
    
    const existingConfig = await prisma.priceConfig.findFirst({
      where: {
        categoryId,
        effectiveDate: effectiveDateObj
      }
    })
    
    if (existingConfig) {
      return {
        success: false,
        error: '该品类在指定日期已有价格配置'
      }
    }
    
    const result = await prisma.$transaction(async (tx) => {
      const priceConfig = await tx.priceConfig.create({
        data: {
          categoryId,
          basePrice,
          effectiveDate: effectiveDateObj,
          isActive: true
        }
      })
      
      if (rebateRules && rebateRules.length > 0) {
        await tx.rebateRule.createMany({
          data: rebateRules.map((rule: any) => ({
            priceConfigId: priceConfig.id,
            minWeight: rule.minWeight,
            maxWeight: rule.maxWeight,
            rebateAmount: rule.rebateAmount,
            rebateType: rule.rebateType || 'per_kg'
          }))
        })
      }
      
      return priceConfig
    })
    
    return {
      success: true,
      data: result,
      message: '价格配置创建成功'
    }
  } catch (error) {
    console.error('Error creating price config:', error)
    return {
      success: false,
      error: '创建价格配置失败'
    }
  }
})
