import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { name, origin, variety, process, altitude, flavorProfile } = body

    const bean = await prisma.coffeeBean.create({
      data: {
        name,
        origin,
        variety,
        process,
        altitude,
        flavorProfile
      }
    })

    return {
      success: true,
      data: bean
    }
  } catch (error) {
    console.error('Error creating bean:', error)
    return {
      success: false,
      error: 'Failed to create bean'
    }
  }
})
