import { prisma } from '~/server/utils/prisma'
import dayjs from 'dayjs'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { status, employeeId, type, search, startDate, endDate, page = 1, pageSize = 20 } = query

  const where: any = {}

  if (status) {
    where.status = { in: Array.isArray(status) ? status : [status] }
  }

  if (employeeId) {
    where.employeeId = employeeId
  }

  if (type) {
    where.type = { in: Array.isArray(type) ? type : [type] }
  }

  if (search) {
    where.OR = [
      { orderNo: { contains: search } },
      { employee: { name: { contains: search } } },
      { remark: { contains: search } }
    ]
  }

  if (startDate && endDate) {
    where.createdAt = {
      gte: dayjs(startDate as string).startOf('day').toDate(),
      lte: dayjs(endDate as string).endOf('day').toDate()
    }
  }

  const total = await prisma.pickupOrder.count({ where })
  const totalPages = Math.ceil(total / Number(pageSize))

  const orders = await prisma.pickupOrder.findMany({
    where,
    include: {
      employee: true,
      bom: true,
      items: {
        include: {
          material: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    skip: (Number(page) - 1) * Number(pageSize),
    take: Number(pageSize)
  })

  return {
    success: true,
    data: {
      items: orders,
      total,
      page: Number(page),
      pageSize: Number(pageSize),
      totalPages
    }
  }
})
