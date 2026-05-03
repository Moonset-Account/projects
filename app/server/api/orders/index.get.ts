import prisma from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            inventory: {
              include: {
                batch: {
                  include: {
                    bean: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        orderDate: 'desc'
      }
    })
    
    return {
      success: true,
      data: orders
    }
  } catch (error) {
    console.error('Error fetching orders:', error)
    return {
      success: false,
      error: 'Failed to fetch orders'
    }
  }
})
