import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { active: true },
      orderBy: { id: 'asc' },
    })
    return Response.json(doctors)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch doctors' }, { status: 500 })
  }
}
