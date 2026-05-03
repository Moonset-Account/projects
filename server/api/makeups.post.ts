import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { studentId, originalDate, makeupDate, fromClassId, toClassId, isCompleted = false } = body

    if (!studentId || !originalDate || !makeupDate || !fromClassId || !toClassId) {
      return createError({
        statusCode: 400,
        statusMessage: '缺少必要参数'
      })
    }

    const makeup = await prisma.makeupClass.create({
      data: {
        studentId,
        originalDate: new Date(originalDate),
        makeupDate: new Date(makeupDate),
        fromClassId,
        toClassId,
        isCompleted
      }
    })

    return {
      success: true,
      data: makeup,
      message: '补课登记成功'
    }
  } catch (error) {
    console.error('补课登记失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '补课登记失败'
    })
  }
})
