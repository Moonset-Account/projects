import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const bom = await prisma.bOM.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          material: true
        },
        orderBy: { sequence: 'asc' }
      }
    }
  })

  if (!bom) {
    throw createError({
      statusCode: 404,
      statusMessage: 'BOM不存在'
    })
  }

  return {
    success: true,
    data: bom
  }
})
