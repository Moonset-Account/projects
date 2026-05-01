import { prisma } from '~/server/utils/prisma'
import dayjs from 'dayjs'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { department, startDate, endDate } = query

  const where: any = {
    status: 'COMPLETED'
  }

  if (startDate && endDate) {
    where.createdAt = {
      gte: dayjs(startDate as string).startOf('day').toDate(),
      lte: dayjs(endDate as string).endOf('day').toDate()
    }
  }

  if (department) {
    where.employee = {
      department
    }
  }

  const pickups = await prisma.pickupOrder.findMany({
    where,
    include: {
      employee: true,
      items: {
        include: {
          material: true
        }
      }
    }
  })

  const employeeStats: Record<string, {
    employeeId: string
    employeeName: string
    department: string
    totalPickups: number
    totalIssued: number
    totalReturned: number
    unusualCount: number
  }> = {}

  for (const pickup of pickups) {
    const key = pickup.employeeId
    if (!employeeStats[key]) {
      employeeStats[key] = {
        employeeId: pickup.employeeId,
        employeeName: pickup.employee.name,
        department: pickup.employee.department,
        totalPickups: 0,
        totalIssued: 0,
        totalReturned: 0,
        unusualCount: 0
      }
    }

    employeeStats[key].totalPickups++

    for (const item of pickup.items) {
      employeeStats[key].totalIssued += item.actualIssuedQty || item.approvedQty || item.requestedQty
      employeeStats[key].totalReturned += item.returnedQty
      
      const lossQty = (item.actualIssuedQty || item.requestedQty) - item.returnedQty
      const lossRate = (item.actualIssuedQty || item.requestedQty) > 0 
        ? lossQty / (item.actualIssuedQty || item.requestedQty) 
        : 0
      
      if (lossRate > 0.2) {
        employeeStats[key].unusualCount++
      }
    }
  }

  const unusualRecords = await prisma.unusualRecord.findMany({
    where: {
      operatorId: { in: Object.keys(employeeStats) }
    }
  })

  for (const record of unusualRecords) {
    if (record.operatorId && employeeStats[record.operatorId]) {
      employeeStats[record.operatorId].unusualCount++
    }
  }

  const analysis = Object.values(employeeStats).map(stat => ({
    ...stat,
    totalLossRate: stat.totalIssued > 0 
      ? parseFloat(((stat.totalIssued - stat.totalReturned) / stat.totalIssued * 100).toFixed(2))
      : 0
  })).sort((a, b) => b.totalLossRate - a.totalLossRate)

  return {
    success: true,
    data: analysis
  }
})
