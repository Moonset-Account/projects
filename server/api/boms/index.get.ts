import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { search, isActive } = query

  const where: any = {}

  if (isActive !== undefined) {
    where.isActive = isActive === 'true'
  }

  if (search) {
    where.OR = [
      { productName: { contains: search } },
      { bomCode: { contains: search } }
    ]
  }

  const boms = await prisma.bOM.findMany({
    where,
    include: {
      items: {
        include: {
          material: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return {
    success: true,
    data: boms
  }
})
