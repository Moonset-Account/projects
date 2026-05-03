import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const packages = await prisma.supplyPackage.findMany({
      include: {
        treatment: true,
        items: {
          include: {
            supply: {
              include: {
                batches: {
                  where: { quantity: { gt: 0 } },
                  orderBy: { receivedAt: 'asc' },
                },
              },
            },
          },
        },
      },
      orderBy: { id: 'asc' },
    })
    return Response.json(packages)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch packages' }, { status: 500 })
  }
}
