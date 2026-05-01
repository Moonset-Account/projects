import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const page = parseInt(query.page as string) || 1
    const pageSize = parseInt(query.pageSize as string) || 20
    const startDate = query.startDate as string
    const endDate = query.endDate as string
    
    const where: any = {}
    
    if (startDate && endDate) {
      where.weighingTime = {
        gte: new Date(startDate),
        lte: new Date(endDate + 'T23:59:59')
      }
    }
    
    const [records, total] = await Promise.all([
      prisma.weighingRecord.findMany({
        where,
        include: {
          category: true,
          settlements: true
        },
        orderBy: {
          weighingTime: 'desc'
        },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      prisma.weighingRecord.count({ where })
    ])
    
    return {
      success: true,
      data: {
        records,
        total,
        page,
        pageSize
      }
    }
  } catch (error) {
    console.error('Error fetching weighing records:', error)
    return {
      success: false,
      error: '获取过磅记录失败'
    }
  }
})
