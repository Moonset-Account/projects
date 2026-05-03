import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const search = query.search as string
    const classId = query.classId as string

    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { parent: { user: { name: { contains: search } } } }
      ]
    }

    if (classId) {
      where.classId = classId
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        class: {
          include: {
            teacher: {
              include: {
                user: true
              }
            }
          }
        },
        parent: {
          include: {
            user: true
          }
        },
        packages: {
          include: {
            packageType: true
          },
          orderBy: {
            purchaseDate: 'desc'
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    return {
      success: true,
      data: students
    }
  } catch (error) {
    console.error('获取学员列表失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '获取学员列表失败'
    })
  }
})
