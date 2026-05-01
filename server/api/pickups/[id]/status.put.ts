import { prisma } from '~/server/utils/prisma'
import type { PickupStatus } from '~/app/types'

const STATUS_TRANSITIONS: Record<PickupStatus, PickupStatus[]> = {
  DRAFT: ['PENDING_APPROVAL', 'CANCELLED'],
  PENDING_APPROVAL: ['APPROVED', 'REJECTED'],
  APPROVED: ['IN_PROGRESS', 'CANCELLED'],
  REJECTED: [],
  IN_PROGRESS: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: []
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const { status, remark, approvedBy, actualQuantity } = body

  const order = await prisma.pickupOrder.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          material: true
        }
      },
      employee: true
    }
  })

  if (!order) {
    throw createError({
      statusCode: 404,
      statusMessage: '领料单不存在'
    })
  }

  const allowedTransitions = STATUS_TRANSITIONS[order.status as PickupStatus]
  if (!allowedTransitions.includes(status)) {
    throw createError({
      statusCode: 400,
      statusMessage: `状态从 ${order.status} 无法流转到 ${status}`
    })
  }

  const updateData: any = {
    status,
    updatedAt: new Date()
  }

  if (remark) {
    updateData.remark = remark
  }

  if (status === 'APPROVED' && approvedBy) {
    updateData.approvedBy = approvedBy
    updateData.approvedAt = new Date()
  }

  if (status === 'COMPLETED') {
    updateData.completedAt = new Date()
    if (actualQuantity) {
      updateData.actualQuantity = actualQuantity
    }
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const result = await tx.pickupOrder.update({
      where: { id },
      data: updateData,
      include: {
        employee: true,
        items: {
          include: {
            material: true
          }
        }
      }
    })

    if (status === 'COMPLETED') {
      for (const item of order.items) {
        const issuedQty = item.actualIssuedQty || item.approvedQty || item.requestedQty
        
        await tx.inventoryLog.create({
          data: {
            materialId: item.materialId,
            beforeQty: item.material.stock,
            changeQty: -issuedQty,
            afterQty: item.material.stock - issuedQty,
            type: 'PICKUP',
            referenceId: id,
            operatorId: order.employeeId,
            remark: `领料单 ${order.orderNo} 出库`
          }
        })

        await tx.material.update({
          where: { id: item.materialId },
          data: {
            stock: item.material.stock - issuedQty,
            status: item.material.stock - issuedQty <= 0 ? 'OUT_OF_STOCK' :
                    item.material.stock - issuedQty <= item.material.minStock ? 'LOW_STOCK' : 'IN_STOCK'
          }
        })
      }
    }

    if (status === 'REJECTED' && remark) {
      await tx.pickupOrder.update({
        where: { id },
        data: { exceptionNote: remark }
      })
    }

    await tx.auditLog.create({
      data: {
        action: 'STATUS_CHANGE',
        entityType: 'PickupOrder',
        entityId: id,
        operatorName: order.employee.name,
        oldValue: JSON.stringify({ status: order.status }),
        newValue: JSON.stringify({ status, remark: remark || '' })
      }
    })

    return result
  })

  return {
    success: true,
    data: updatedOrder,
    message: '状态更新成功'
  }
})
