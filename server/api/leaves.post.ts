import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { studentId, date, reason, isApproved = true } = body

    if (!studentId || !date || !reason) {
      return createError({
        statusCode: 400,
        statusMessage: '缺少必要参数'
      })
    }

    const leaveDate = new Date(date)

    const leave = await prisma.leaveRecord.create({
      data: {
        studentId,
        date: leaveDate,
        reason,
        isApproved
      }
    })

    return {
      success: true,
      data: leave,
      message: '请假登记成功'
    }
  } catch (error) {
    console.error('请假登记失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '请假登记失败'
    })
  }
})
