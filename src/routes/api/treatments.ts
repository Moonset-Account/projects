import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const treatments = await prisma.treatment.findMany({
      where: { active: true },
      orderBy: { id: 'asc' },
    })
    return Response.json(treatments)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch treatments' }, { status: 500 })
  }
}
