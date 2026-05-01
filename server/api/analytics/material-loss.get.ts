import { prisma } from '~/server/utils/prisma'
import dayjs from 'dayjs'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { category, startDate, endDate, materialId } = query

  const where: any = {}

  if (startDate && endDate) {
    where.createdAt = {
      gte: dayjs(startDate as string).startOf('day').toDate(),
      lte: dayjs(endDate as string).endOf('day').toDate()
    }
  }

  where.status = 'COMPLETED'

  const pickups = await prisma.pickupOrder.findMany({
    where,
    include: {
      items: {
        include: {
          material: true
        }
      }
    }
  })

  const materialStats: Record<string, {
    materialId: string
    materialName: string
    category: string
    totalRequested: number
    totalIssued: number
    totalReturned: number
  }> = {}

  for (const pickup of pickups) {
    for (const item of pickup.items) {
      if (materialId && item.materialId !== materialId) continue
      if (category && item.material.category !== category) continue

      const key = item.materialId
      if (!materialStats[key]) {
        materialStats[key] = {
          materialId: item.materialId,
          materialName: item.material.name,
          category: item.material.category,
          totalRequested: 0,
          totalIssued: 0,
          totalReturned: 0
        }
      }

      materialStats[key].totalRequested += item.requestedQty
      materialStats[key].totalIssued += item.actualIssuedQty || item.approvedQty || item.requestedQty
      materialStats[key].totalReturned += item.returnedQty
    }
  }

  const analysis = Object.values(materialStats).map(stat => ({
    ...stat,
    lossQty: stat.totalIssued - stat.totalReturned,
    lossRate: stat.totalIssued > 0 
      ? parseFloat(((stat.totalIssued - stat.totalReturned) / stat.totalIssued * 100).toFixed(2))
      : 0,
    period: startDate && endDate 
      ? `${startDate} - ${endDate}`
      : '全部'
  })).sort((a, b) => b.lossRate - a.lossRate)

  return {
    success: true,
    data: analysis
  }
})
