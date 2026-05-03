import prisma from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  try {
    const beans = await prisma.coffeeBean.findMany({
      include: {
        batches: true
      },
      orderBy: {
        name: 'asc'
      }
    })
    
    return {
      success: true,
      data: beans
    }
  } catch (error) {
    console.error('Error fetching beans:', error)
    return {
      success: false,
      error: 'Failed to fetch beans'
    }
  }
})
