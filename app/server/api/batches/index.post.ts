import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { 
      batchNumber, 
      beanId, 
      greenWeight, 
      roastedWeight, 
      roastDate,
      roasterName,
      ambientTemp,
      humidity,
      notes,
      curvePoints,
      keyNodes
    } = body

    const weightLossPercent = roastedWeight && greenWeight 
      ? ((greenWeight - roastedWeight) / greenWeight) * 100 
      : null

    const batch = await prisma.roastBatch.create({
      data: {
        batchNumber,
        beanId,
        greenWeight,
        roastedWeight,
        weightLossPercent,
        roastDate: roastDate ? new Date(roastDate) : new Date(),
        roasterName,
        ambientTemp,
        humidity,
        notes,
        curvePoints: curvePoints ? {
          create: curvePoints.map((p: any) => ({
            timeSeconds: p.timeSeconds,
            temperature: p.temperature
          }))
        } : undefined,
        keyNodes: keyNodes ? {
          create: keyNodes.map((n: any) => ({
            nodeType: n.nodeType,
            timeSeconds: n.timeSeconds,
            temperature: n.temperature,
            notes: n.notes
          }))
        } : undefined
      },
      include: {
        bean: true,
        curvePoints: true,
        keyNodes: true
      }
    })

    return {
      success: true,
      data: batch
    }
  } catch (error) {
    console.error('Error creating batch:', error)
    return {
      success: false,
      error: 'Failed to create batch'
    }
  }
})
