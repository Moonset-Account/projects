import prisma from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  try {
    const batches = await prisma.roastBatch.findMany({
      include: {
        bean: true,
        curvePoints: {
          orderBy: {
            timeSeconds: 'asc'
          }
        },
        keyNodes: {
          orderBy: {
            timeSeconds: 'asc'
          }
        },
        cuppingScores: {
          include: {
            flavorTags: true,
            reRoastSuggestion: true
          }
        },
        inventory: true
      },
      orderBy: {
        roastDate: 'desc'
      }
    })
    
    return {
      success: true,
      data: batches
    }
  } catch (error) {
    console.error('Error fetching batches:', error)
    return {
      success: false,
      error: 'Failed to fetch batches'
    }
  }
})
