import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const order = await prisma.pickupOrder.findUnique({
    where: { id },
    include: {
      employee: true,
      bom: {
        include: {
          items: {
            include: {
              material: true
            }
          }
        }
      },
      items: {
        include: {
          material: true
        }
      }
    }
  })

  if (!order) {
    throw createError({
      statusCode: 404,
      statusMessage: '领料单不存在'
    })
  }

  return {
    success: true,
    data: order
  }
})
