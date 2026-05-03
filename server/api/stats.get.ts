import prisma from '../utils/prisma'
import { AttendanceStatus, PackageStatus } from '@prisma/client'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const startDate = query.startDate as string
    const endDate = query.endDate as string
    const classId = query.classId as string

    const now = new Date()
    const defaultStartDate = new Date(now.getFullYear(), now.getMonth(), 1)
    const defaultEndDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

    const start = startDate ? new Date(startDate) : defaultStartDate
    const end = endDate ? new Date(endDate) : defaultEndDate

    const attendanceWhere: any = {
      date: {
        gte: start,
        lte: end
      }
    }

    if (classId) {
      attendanceWhere.classId = classId
    }

    const [
      totalStudents,
      activePackages,
      expiringPackages,
      totalAttendances,
      presentAttendances,
      absentAttendances,
      leaveAttendances,
      todayAttendances
    ] = await Promise.all([
      prisma.student.count(),
      prisma.studentPackage.count({
        where: {
          status: PackageStatus.ACTIVE
        }
      }),
      prisma.studentPackage.count({
        where: {
          status: PackageStatus.ACTIVE,
          expireDate: {
            lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),
      prisma.attendance.count({
        where: attendanceWhere
      }),
      prisma.attendance.count({
        where: {
          ...attendanceWhere,
          status: AttendanceStatus.PRESENT
        }
      }),
      prisma.attendance.count({
        where: {
          ...attendanceWhere,
          status: AttendanceStatus.ABSENT
        }
      }),
      prisma.attendance.count({
        where: {
          ...attendanceWhere,
          status: AttendanceStatus.LEAVE
        }
      }),
      prisma.attendance.findMany({
        where: {
          date: {
            gte: new Date(now.setHours(0, 0, 0, 0)),
            lte: new Date(now.setHours(23, 59, 59, 999))
          }
        },
        include: {
          student: true,
          class: true
        }
      })
    ])

    const attendanceRate = totalAttendances > 0 
      ? Math.round((presentAttendances / totalAttendances) * 100) 
      : 0

    const topAbsentStudents = await prisma.$queryRaw`
      SELECT 
        s.id,
        s.name,
        COUNT(a.id) as absentCount
      FROM Student s
      LEFT JOIN Attendance a ON s.id = a.studentId AND a.status = 'ABSENT' AND a.date >= ${start}
      GROUP BY s.id, s.name
      ORDER BY absentCount DESC
      LIMIT 10
    `

    const weeklyAttendance = await prisma.$queryRaw`
      SELECT 
        strftime('%Y-%W', date) as week,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'ABSENT' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'LEAVE' THEN 1 ELSE 0 END) as leave
      FROM Attendance
      WHERE date >= ${start} AND date <= ${end}
      GROUP BY week
      ORDER BY week
    `

    return {
      success: true,
      data: {
        summary: {
          totalStudents,
          activePackages,
          expiringPackages,
          totalAttendances,
          presentAttendances,
          absentAttendances,
          leaveAttendances,
          attendanceRate
        },
        todayAttendances,
        topAbsentStudents,
        weeklyAttendance,
        dateRange: {
          start: start.toISOString(),
          end: end.toISOString()
        }
      }
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '获取统计数据失败'
    })
  }
})
