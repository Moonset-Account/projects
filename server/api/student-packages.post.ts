import prisma from '../utils/prisma'
import { PackageStatus } from '@prisma/client'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { studentId, packageTypeId, purchaseDate } = body

    if (!studentId || !packageTypeId) {
      return createError({
        statusCode: 400,
        statusMessage: '缺少必要参数'
      })
    }

    const packageType = await prisma.packageType.findUnique({
      where: { id: packageTypeId }
    })

    if (!packageType) {
      return createError({
        statusCode: 404,
        statusMessage: '课包类型不存在'
      })
    }

    const purchaseDateTime = purchaseDate ? new Date(purchaseDate) : new Date()
    const expireDate = new Date(purchaseDateTime)
    expireDate.setDate(expireDate.getDate() + packageType.durationDays)

    const studentPackage = await prisma.studentPackage.create({
      data: {
        studentId,
        packageTypeId,
        purchaseDate: purchaseDateTime,
        expireDate,
        totalClasses: packageType.totalClasses,
        usedClasses: 0,
        status: PackageStatus.ACTIVE
      },
      include: {
        packageType: true
      }
    })

    return {
      success: true,
      data: studentPackage,
      message: '课包购买成功'
    }
  } catch (error) {
    console.error('购买课包失败:', error)
    return createError({
      statusCode: 500,
      statusMessage: '购买课包失败'
    })
  }
})
