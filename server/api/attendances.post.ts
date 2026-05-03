import prisma from '../utils/prisma'
import { AttendanceStatus, PackageStatus } from '@prisma/client'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { classId, studentId, date, status, autoDeduct = true } = body

    if (!classId || !studentId || !date || !status) {
      return createError({
        statusCode: 400,
        statusMessage: '缺少必要参数'
      })
    }

    const attendanceDate = new Date(date)

    let studentPackageId: string | undefined
    let studentPackage: any = null

    if (autoDeduct && status === AttendanceStatus.PRESENT) {
      const activePackages = await prisma.studentPackage.findMany({
        where: {
          studentId,
          status: PackageStatus.ACTIVE,
          usedClasses: {
            lt: prisma.studentPackage.fields.totalClasses
          },
          expireDate: {
            gt: new Date()
          }
        },
        orderBy: {
          purchaseDate: 'asc'
        }
      })

      if (activePackages.length > 0) {
        studentPackage = activePackages[0]
        studentPackageId = studentPackage.id

        await prisma.studentPackage.update({
          where: { id: studentPackageId },
          data: {
            usedClasses: {
              increment: 1
            }
          }
        })
      }
    }

    const attendance = await prisma.attendance.create({
      data: {
        classId,
        studentId,
        date: attendanceDate,
        status: status as AttendanceStatus,
        studentPackageId,
        notified: false
      },
      include: {
        class: true,
        studentPackage: {
          include: {
            packageType: true
          }
        }
      }
    })

    return {
      success: true,
      data: attendance,
      message: '考勤记录创建成功'
    }
  } catch (error) {
    console.error('创建考勤记录失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '创建考勤记录失败'
    })
  }
})
