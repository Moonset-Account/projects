import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { employeeId, type = 'NORMAL', bomId, remark, items } = body

  if (!employeeId) {
    throw createError({
      statusCode: 400,
      statusMessage: '请选择领用人'
    })
  }

  if (!items || items.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: '请至少添加一个物料'
    })
  }

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId }
  })

  if (!employee) {
    throw createError({
      statusCode: 404,
      statusMessage: '员工不存在'
    })
  }

  let bom = null
  if (bomId) {
    bom = await prisma.bOM.findUnique({
      where: { id: bomId },
      include: { items: true }
    })
    if (!bom) {
      throw createError({
        statusCode: 404,
        statusMessage: 'BOM不存在'
      })
    }
  }

  const validatedItems = []
  const errors = []
  const materials = []

  for (const item of items) {
    const material = await prisma.material.findUnique({
      where: { id: item.materialId }
    })

    if (!material) {
      errors.push(`物料 ${item.materialId} 不存在`)
      continue
    }

    if (item.requestedQty <= 0) {
      errors.push(`物料 ${material.name} 的领料数量必须大于0`)
      continue
    }

    if (material.stock < item.requestedQty) {
      errors.push(`物料 ${material.name} 库存不足，当前库存: ${material.stock}，申请数量: ${item.requestedQty}`)
    }

    materials.push(material)
    validatedItems.push({
      materialId: item.materialId,
      requestedQty: item.requestedQty,
      unit: item.unit || material.unit,
      remark: item.remark
    })
  }

  if (errors.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: errors[0]
    })
  }

  const totalQuantity = validatedItems.reduce((sum, item) => sum + item.requestedQty, 0)
  const date = new Date()
  const dateStr = date.getFullYear().toString() + 
                  (date.getMonth() + 1).toString().padStart(2, '0') + 
                  date.getDate().toString().padStart(2, '0')
  
  const todayCount = await prisma.pickupOrder.count({
    where: {
      createdAt: {
        gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
        lt: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
      }
    }
  })

  const orderNo = `LL${dateStr}${(todayCount + 1).toString().padStart(4, '0')}`

  const order = await prisma.$transaction(async (tx) => {
    const pickupOrder = await tx.pickupOrder.create({
      data: {
        orderNo,
        type,
        status: 'DRAFT',
        employeeId,
        bomId: bomId || null,
        totalQuantity,
        remark: remark || null,
        items: {
          create: validatedItems.map(item => ({
            ...item,
            materialId: item.materialId,
            requestedQty: item.requestedQty,
            unit: item.unit
          }))
        }
      },
      include: {
        employee: true,
        items: {
          include: {
            material: true
          }
        }
      }
    })

    await tx.auditLog.create({
      data: {
        action: 'CREATE',
        entityType: 'PickupOrder',
        entityId: pickupOrder.id,
        operatorName: employee.name,
        newValue: JSON.stringify({
          orderNo,
          type,
          items: validatedItems.map(i => ({ materialId: i.materialId, qty: i.requestedQty }))
        })
      }
    })

    return pickupOrder
  })

  return {
    success: true,
    data: order,
    message: '领料单创建成功'
  }
})
