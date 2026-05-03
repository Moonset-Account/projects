import prisma from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  try {
    const inventory = await prisma.inventory.findMany({
      include: {
        batch: {
          include: {
            bean: true
          }
        },
        orders: {
          include: {
            order: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })
    
    const inventoryWithCalculations = inventory.map(item => ({
      ...item,
      availableWeight: item.currentWeight - item.reservedWeight
    }))
    
    return {
      success: true,
      data: inventoryWithCalculations
    }
  } catch (error) {
    console.error('Error fetching inventory:', error)
    return {
      success: false,
      error: 'Failed to fetch inventory'
    }
  }
})
