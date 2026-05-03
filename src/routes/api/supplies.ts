import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const supplies = await prisma.supply.findMany({
      include: {
        batches: {
          where: { quantity: { gt: 0 } },
          orderBy: { receivedAt: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    })
    
    const suppliesWithStock = supplies.map((supply: any) => {
      const totalStock = supply.batches.reduce((sum: number, batch: any) => sum + batch.quantity, 0)
      return {
        ...supply,
        totalStock,
        isLowStock: totalStock <= supply.warningThreshold,
      }
    })
    
    return Response.json(suppliesWithStock)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch supplies' }, { status: 500 })
  }
}
