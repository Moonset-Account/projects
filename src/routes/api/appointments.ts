import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const date = url.searchParams.get('date')
    const doctorId = url.searchParams.get('doctorId')

    let where: any = {}
    if (date) {
      const dateObj = new Date(date)
      const nextDay = new Date(dateObj)
      nextDay.setDate(nextDay.getDate() + 1)
      where.date = {
        gte: dateObj,
        lt: nextDay,
      }
    }
    if (doctorId) {
      where.doctorId = parseInt(doctorId)
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        doctor: true,
        chair: true,
        patient: true,
        treatment: true,
        deductionLogs: {
          include: {
            package: true,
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
        },
      },
      orderBy: { startTime: 'asc' },
    })
    return Response.json(appointments)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch appointments' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()

    const startTime = new Date(data.startTime)
    const endTime = new Date(data.endTime)

    const conflictingAppointments = await prisma.appointment.findMany({
      where: {
        OR: [
          { doctorId: data.doctorId },
          { chairId: data.chairId },
        ],
        AND: [
          { startTime: { lt: endTime } },
          { endTime: { gt: startTime } },
        ],
        NOT: {
          status: { in: ['completed', 'cancelled'] },
        },
      },
      include: {
        doctor: true,
        chair: true,
        patient: true,
      },
    })

    if (conflictingAppointments.length > 0) {
      const conflicts = conflictingAppointments.map((app: any) => {
        let conflictType = ''
        if (app.doctorId === data.doctorId && app.chairId === data.chairId) {
          conflictType = '医生和椅位'
        } else if (app.doctorId === data.doctorId) {
          conflictType = '医生'
        } else {
          conflictType = '椅位'
        }
        return {
          id: app.id,
          conflictType,
          doctor: app.doctor.name,
          chair: app.chair.name,
          patient: app.patient.name,
          startTime: app.startTime,
          endTime: app.endTime,
          status: app.status,
        }
      })

      return Response.json({
        error: '预约冲突',
        conflicts,
      }, { status: 409 })
    }

    const appointment = await prisma.appointment.create({
      data: {
        date: new Date(data.date),
        startTime,
        endTime,
        status: 'scheduled',
        notes: data.notes,
        doctorId: data.doctorId,
        chairId: data.chairId,
        patientId: data.patientId,
        treatmentId: data.treatmentId || null,
      },
      include: {
        doctor: true,
        chair: true,
        patient: true,
        treatment: true,
      },
    })

    return Response.json(appointment)
  } catch (error) {
    return Response.json({ error: 'Failed to create appointment' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const url = new URL(request.url)
    const id = parseInt(url.searchParams.get('id') || '0')
    const data = await request.json()

    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: data.status,
        notes: data.notes,
      },
      include: {
        doctor: true,
        chair: true,
        patient: true,
        treatment: true,
      },
    })

    return Response.json(appointment)
  } catch (error) {
    return Response.json({ error: 'Failed to update appointment' }, { status: 500 })
  }
}
