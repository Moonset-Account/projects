import prisma from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  try {
    const cuppingScores = await prisma.cuppingScore.findMany({
      include: {
        batch: {
          include: {
            bean: true
          }
        },
        flavorTags: true,
        reRoastSuggestion: true
      },
      orderBy: {
        cuppingDate: 'desc'
      }
    })
    
    return {
      success: true,
      data: cuppingScores
    }
  } catch (error) {
    console.error('Error fetching cupping scores:', error)
    return {
      success: false,
      error: 'Failed to fetch cupping scores'
    }
  }
})
