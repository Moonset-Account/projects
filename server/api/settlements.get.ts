import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const page = parseInt(query.page as string) || 1
    const pageSize = parseInt(query.pageSize as string) || 20
    const recordId = query.recordId as string
    
    const where: any = {}
    
    if (recordId) {
      where.recordId = recordId
    }
    
    const [settlements, total] = await Promise.all([
      prisma.settlement.findMany({
        where,
        include: {
          weighingRecord: {
            include: {
              category: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      prisma.settlement.count({ where })
    ])
    
    return {
      success: true,
      data: {
        settlements,
        total,
        page,
        pageSize
      }
    }
  } catch (error) {
    console.error('Error fetching settlements:', error)
    return {
      success: false,
      error: '获取结算单失败'
    }
  }
})
