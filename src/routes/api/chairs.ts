import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const chairs = await prisma.chair.findMany({
      where: { active: true },
      orderBy: { id: 'asc' },
    })
    return Response.json(chairs)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch chairs' }, { status: 500 })
  }
}
