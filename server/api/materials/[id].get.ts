import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const material = await prisma.material.findUnique({
    where: { id }
  })

  if (!material) {
    throw createError({
      statusCode: 404,
      statusMessage: '物料不存在'
    })
  }

  return {
    success: true,
    data: material
  }
})
