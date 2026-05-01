import { prisma } from '~/server/utils/prisma'
import dayjs from 'dayjs'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { daysOverdue = 90, category } = query

  const cutoffDate = dayjs().subtract(Number(daysOverdue), 'day').toDate()

  const where: any = {
    stock: { gt: 0 }
  }

  if (category) {
    where.category = category
  }

  const materials = await prisma.material.findMany({
    where,
    include: {
      inventoryLogs: {
        orderBy: { createdAt: 'desc' },
        take: 1
      },
      pickupItems: {
        include: {
          pickup: true
        },
        orderBy: { pickup: { createdAt: 'desc' } },
        take: 1
      }
    }
  })

  const deadStock = materials.map(material => {
    const lastTransaction = material.inventoryLogs[0]?.createdAt || 
                           material.pickupItems[0]?.pickup.createdAt ||
                           material.createdAt
    
    const daysSinceUse = dayjs().diff(lastTransaction, 'day')
    const isOverdue = daysSinceUse >= Number(daysOverdue)

    return {
      id: material.id,
      materialCode: material.materialCode,
      barcode: material.barcode,
      name: material.name,
      category: material.category,
      unit: material.unit,
      stock: material.stock,
      minStock: material.minStock,
      lastTransactionDate: lastTransaction,
      daysSinceUse,
      isOverdue,
      estimatedValue: material.stock * (material.id.length % 100 + 10)
    }
  }).filter(item => item.isOverdue)

  const categories = [...new Set(deadStock.map(m => m.category))]

  const summary = {
    totalItems: deadStock.length,
    totalStock: deadStock.reduce((sum, item) => sum + item.stock, 0),
    totalValue: deadStock.reduce((sum, item) => sum + item.estimatedValue, 0),
    categories: categories.map(cat => ({
      category: cat,
      itemCount: deadStock.filter(m => m.category === cat).length,
      stockValue: deadStock.filter(m => m.category === cat).reduce((sum, item) => sum + item.estimatedValue, 0)
    }))
  }

  return {
    success: true,
    data: {
      items: deadStock,
      summary
    }
  }
})
