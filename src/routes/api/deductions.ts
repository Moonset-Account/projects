import { prisma } from '~/lib/prisma'
import { Prisma } from '@prisma/client'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { packageId, appointmentId, notes } = data

    const pkg = await prisma.supplyPackage.findUnique({
      where: { id: packageId },
      include: {
        items: {
          include: {
            supply: {
              include: {
                batches: {
                  orderBy: { receivedAt: 'asc' },
                  where: { quantity: { gt: 0 } },
                },
              },
            },
          },
        },
      },
    })

    if (!pkg) {
      return Response.json({ error: '套餐不存在' }, { status: 404 })
    }

    const insufficientSupplies: { supplyName: string; required: number; available: number }[] = []

    for (const item of pkg.items) {
      const available = item.supply.batches.reduce((sum: number, batch: any) => sum + batch.quantity, 0)
      if (available < item.quantity) {
        insufficientSupplies.push({
          supplyName: item.supply.name,
          required: item.quantity,
          available,
        })
      }
    }

    if (insufficientSupplies.length > 0) {
      return Response.json({
        error: '库存不足',
        insufficientSupplies,
      }, { status: 409 })
    }

    let totalPrice = new Prisma.Decimal(0)
    const deductionItems: { batchId: number; quantity: number; price: Prisma.Decimal; totalPrice: Prisma.Decimal }[] = []

    for (const item of pkg.items) {
      let remainingQty = item.quantity
      for (const batch of item.supply.batches) {
        if (remainingQty <= 0) break
        const deductQty = Math.min(batch.quantity, remainingQty)
        const batchTotalPrice = batch.price.times(deductQty)
        
        deductionItems.push({
          batchId: batch.id,
          quantity: deductQty,
          price: batch.price,
          totalPrice: batchTotalPrice,
        })
        
        totalPrice = totalPrice.plus(batchTotalPrice)
        remainingQty -= deductQty
      }
    }

    const deductionLog = await prisma.$transaction(async (tx) => {
      const log = await tx.deductionLog.create({
        data: {
          appointmentId: appointmentId || null,
          packageId,
          quantity: 1,
          totalPrice,
          notes,
        },
      })

      for (const item of deductionItems) {
        await tx.deductionItem.create({
          data: {
            deductionLogId: log.id,
            batchId: item.batchId,
            quantity: item.quantity,
            price: item.price,
            totalPrice: item.totalPrice,
          },
        })

        await tx.supplyBatch.update({
          where: { id: item.batchId },
          data: {
            quantity: {
              decrement: item.quantity,
            },
          },
        })
      }

      return log
    })

    const result = await prisma.deductionLog.findUnique({
      where: { id: deductionLog.id },
      include: {
        package: true,
        appointment: {
          include: {
            patient: true,
          },
        },
        items: {
          include: {
            batch: {
              include: {
                supply: true,
              },
            },
          },
        },
      },
    })

    return Response.json(result)
  } catch (error) {
    console.error('Deduction error:', error)
    return Response.json({ error: '扣减失败' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '50')

    const logs = await prisma.deductionLog.findMany({
      take: limit,
      include: {
        package: true,
        appointment: {
          include: {
            patient: true,
          },
        },
        items: {
          include: {
            batch: {
              include: {
                supply: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return Response.json(logs)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch deduction logs' }, { status: 500 })
  }
}
