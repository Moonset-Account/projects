import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const requestBody = await readBody(event)
    const {
      batchId,
      cuppingDate,
      cupperName,
      aroma,
      flavor,
      aftertaste,
      acidity,
      body,
      uniformity,
      cleanCup,
      sweetness,
      overall,
      defects,
      notes,
      flavorTags,
      reRoastSuggestion
    } = requestBody

    const totalScore = (
      (aroma || 0) +
      (flavor || 0) +
      (aftertaste || 0) +
      (acidity || 0) +
      (body || 0) +
      (uniformity || 0) +
      (cleanCup || 0) +
      (sweetness || 0) +
      (overall || 0) -
      (defects || 0)
    )

    const cuppingScore = await prisma.cuppingScore.create({
      data: {
        batchId,
        cuppingDate: cuppingDate ? new Date(cuppingDate) : new Date(),
        cupperName,
        aroma: aroma || 0,
        flavor: flavor || 0,
        aftertaste: aftertaste || 0,
        acidity: acidity || 0,
        body: body || 0,
        uniformity: uniformity || 0,
        cleanCup: cleanCup || 0,
        sweetness: sweetness || 0,
        overall: overall || 0,
        defects: defects || 0,
        totalScore,
        notes,
        flavorTags: flavorTags ? {
          create: flavorTags.map((tag: any) => ({
            name: tag.name,
            category: tag.category,
            intensity: tag.intensity
          }))
        } : undefined,
        reRoastSuggestion: reRoastSuggestion ? {
          create: {
            suggestedAction: reRoastSuggestion.suggestedAction,
            reason: reRoastSuggestion.reason,
            targetProfile: reRoastSuggestion.targetProfile,
            priority: reRoastSuggestion.priority || 'medium'
          }
        } : undefined
      },
      include: {
        flavorTags: true,
        reRoastSuggestion: true
      }
    })

    return {
      success: true,
      data: cuppingScore
    }
  } catch (error) {
    console.error('Error creating cupping score:', error)
    return {
      success: false,
      error: 'Failed to create cupping score'
    }
  }
})
