import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const patients = await prisma.patient.findMany({
      orderBy: { id: 'asc' },
    })
    return Response.json(patients)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch patients' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const patient = await prisma.patient.create({
      data: {
        name: data.name,
        phone: data.phone,
        age: data.age,
        gender: data.gender,
      },
    })
    return Response.json(patient)
  } catch (error) {
    return Response.json({ error: 'Failed to create patient' }, { status: 500 })
  }
}
