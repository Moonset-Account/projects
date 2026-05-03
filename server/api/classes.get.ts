import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const classes = await prisma.class.findMany({
      include: {
        teacher: {
          include: {
            user: true
          }
        },
        students: {
          include: {
            packages: {
              where: {
                status: 'ACTIVE'
              }
            }
          }
        }
      },
      orderBy: {
        dayOfWeek: 'asc'
      }
    })

    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

    const classesWithInfo = classes.map(cls => ({
      ...cls,
      dayName: dayNames[cls.dayOfWeek],
      studentCount: cls.students.length,
      activePackageCount: cls.students.filter(s => s.packages.length > 0).length
    }))

    return {
      success: true,
      data: classesWithInfo
    }
  } catch (error) {
    console.error('获取班级列表失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '获取班级列表失败'
    })
  }
})
