import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { priceConfigs, effectiveDate } = body
    
    const effectiveDateObj = new Date(effectiveDate)
    effectiveDateObj.setHours(0, 0, 0, 0)
    
    const results = await prisma.$transaction(async (tx) => {
      const createdConfigs: any[] = []
      
      for (const config of priceConfigs) {
        const { categoryId, basePrice, rebateRules } = config
        
        const existingConfig = await tx.priceConfig.findFirst({
          where: {
            categoryId,
            effectiveDate: effectiveDateObj
          }
        })
        
        if (existingConfig) {
          await tx.priceConfig.update({
            where: { id: existingConfig.id },
            data: {
              basePrice,
              isActive: true
            }
          })
          
          await tx.rebateRule.deleteMany({
            where: { priceConfigId: existingConfig.id }
          })
          
          if (rebateRules && rebateRules.length > 0) {
            await tx.rebateRule.createMany({
              data: rebateRules.map((rule: any) => ({
                priceConfigId: existingConfig.id,
                minWeight: rule.minWeight,
                maxWeight: rule.maxWeight,
                rebateAmount: rule.rebateAmount,
                rebateType: rule.rebateType || 'per_kg'
              }))
            })
          }
          
          createdConfigs.push(existingConfig)
        } else {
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
          
          createdConfigs.push(priceConfig)
        }
      }
      
      return createdConfigs
    })
    
    return {
      success: true,
      data: results,
      message: `成功批量更新 ${results.length} 个价格配置`
    }
  } catch (error) {
    console.error('Error batch updating price configs:', error)
    return {
      success: false,
      error: '批量更新价格配置失败'
    }
  }
})
