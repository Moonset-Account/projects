import prisma from '../../utils/prisma'
import { AttendanceStatus, PackageStatus } from '@prisma/client'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { classId, date, attendances, autoDeduct = true } = body

    if (!classId || !date || !attendances || !Array.isArray(attendances)) {
      return createError({
        statusCode: 400,
        statusMessage: '缺少必要参数'
      })
    }

    const attendanceDate = new Date(date)

    const results = []

    for (const item of attendances) {
      const { studentId, status } = item

      try {
        let studentPackageId: string | undefined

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
            studentPackageId = activePackages[0].id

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

        const existingAttendance = await prisma.attendance.findFirst({
          where: {
            classId,
            studentId,
            date: attendanceDate
          }
        })

        let attendance

        if (existingAttendance) {
          attendance = await prisma.attendance.update({
            where: { id: existingAttendance.id },
            data: {
              status: status as AttendanceStatus,
              studentPackageId: studentPackageId || existingAttendance.studentPackageId
            },
            include: {
              studentPackage: {
                include: {
                  packageType: true
                }
              }
            }
          })
        } else {
          attendance = await prisma.attendance.create({
            data: {
              classId,
              studentId,
              date: attendanceDate,
              status: status as AttendanceStatus,
              studentPackageId,
              notified: false
            },
            include: {
              studentPackage: {
                include: {
                  packageType: true
                }
              }
            }
          })
        }

        results.push({
          success: true,
          studentId,
          data: attendance
        })
      } catch (error) {
        console.error(`处理学员 ${studentId} 考勤失败:`, error)
        results.push({
          success: false,
          studentId,
          error: '处理失败'
        })
      }
    }

    const successCount = results.filter(r => r.success).length
    const failCount = results.filter(r => !r.success).length

    return {
      success: true,
      data: {
        total: attendances.length,
        success: successCount,
        failed: failCount,
        results
      },
      message: `批量点名完成：成功 ${successCount} 条，失败 ${failCount} 条`
    }
  } catch (error) {
    console.error('批量点名失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '批量点名失败'
    })
  }
})
