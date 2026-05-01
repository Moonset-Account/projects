import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { department, isActive, search } = query

  const where: any = {}

  if (department) {
    where.department = department
  }

  if (isActive !== undefined) {
    where.isActive = isActive === 'true'
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { employeeId: { contains: search } }
    ]
  }

  const employees = await prisma.employee.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  })

  return {
    success: true,
    data: employees
  }
})
