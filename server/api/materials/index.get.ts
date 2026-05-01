import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { category, search, status } = query

  const where: any = {}

  if (category) {
    where.category = category
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { materialCode: { contains: search } },
      { barcode: { contains: search } }
    ]
  }

  if (status) {
    where.status = { in: Array.isArray(status) ? status : [status] }
  }

  const materials = await prisma.material.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  })

  return {
    success: true,
    data: materials
  }
})
