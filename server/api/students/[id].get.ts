import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    
    if (!id) {
      return createError({
        statusCode: 400,
        statusMessage: '缺少学员ID'
      })
    }

    const student = await prisma.student.findUnique({
      where: { id },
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
        },
        attendances: {
          include: {
            class: true
          },
          orderBy: {
            date: 'desc'
          },
          take: 20
        },
        leaves: {
          orderBy: {
            date: 'desc'
          },
          take: 10
        },
        makeups: {
          orderBy: {
            makeupDate: 'desc'
          },
          take: 10
        }
      }
    })

    if (!student) {
      return createError({
        statusCode: 404,
        statusMessage: '学员不存在'
      })
    }

    return {
      success: true,
      data: student
    }
  } catch (error) {
    console.error('获取学员详情失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '获取学员详情失败'
    })
  }
})
