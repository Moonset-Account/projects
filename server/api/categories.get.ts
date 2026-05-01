import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const categories = await prisma.scrapCategory.findMany({
      orderBy: { displayOrder: 'asc' }
    })
    
    return {
      success: true,
      data: categories
    }
  } catch (error) {
    console.error('Error fetching categories:', error)
    return {
      success: false,
      error: '获取品类列表失败'
    }
  }
})
