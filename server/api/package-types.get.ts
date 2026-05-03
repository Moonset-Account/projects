import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const packageTypes = await prisma.packageType.findMany({
      where: {
        isActive: true
      },
      orderBy: {
        totalClasses: 'asc'
      }
    })

    return {
      success: true,
      data: packageTypes
    }
  } catch (error) {
    console.error('获取课包类型失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '获取课包类型失败'
    })
  }
})
