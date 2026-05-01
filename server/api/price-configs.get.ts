import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const date = query.date as string
    const today = date ? new Date(date) : new Date()
    today.setHours(0, 0, 0, 0)
    
    const priceConfigs = await prisma.priceConfig.findMany({
      where: {
        isActive: true,
        effectiveDate: {
          lte: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      },
      include: {
        category: true,
        rebateRules: {
          orderBy: { minWeight: 'asc' }
        }
      },
      orderBy: {
        effectiveDate: 'desc'
      }
    })
    
    const uniqueConfigs = new Map<string, typeof priceConfigs[0]>()
    for (const config of priceConfigs) {
      if (!uniqueConfigs.has(config.categoryId)) {
        uniqueConfigs.set(config.categoryId, config)
      }
    }
    
    return {
      success: true,
      data: Array.from(uniqueConfigs.values())
    }
  } catch (error) {
    console.error('Error fetching price configs:', error)
    return {
      success: false,
      error: '获取价格配置失败'
    }
  }
})
