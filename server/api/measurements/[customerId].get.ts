import { getMockCustomerById, getMockMeasurements } from '~/server/data/mockData'
import type { Season } from '@prisma/client'

export default defineEventHandler(async (event) => {
  const customerId = getRouterParam(event, 'customerId')
  const query = getQuery(event)
  const season = query.season as Season | undefined
  const includeDifferences = query.includeDifferences === 'true'
  
  if (!customerId) {
    throw createError({
      statusCode: 400,
      statusMessage: '缺少客户ID'
    })
  }
  
  await new Promise(resolve => setTimeout(resolve, 300))
  
  const customer = getMockCustomerById(customerId)
  
  if (!customer) {
    throw createError({
      statusCode: 404,
      statusMessage: '客户不存在'
    })
  }
  
  const measurements = getMockMeasurements(customerId, season)
  
  const measurementsWithComparison = measurements.map(m => {
    const result: Record<string, unknown> = {
      id: m.id,
      customerId: m.customerId,
      season: m.season,
      version: m.version,
      measuredAt: m.measuredAt,
      measuredBy: m.measuredBy,
      notes: m.notes,
      isLatest: m.isLatest,
      values: m.values,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt
    }
    
    if (includeDifferences && m.version > 1) {
      const previousVersion = measurements.find(pm => pm.version === m.version - 1 && pm.season === m.season)
      
      if (previousVersion) {
        const differences: Record<string, {
          current: number | null
          previous: number | null
          difference: number | null
          percentage: number | null
        }> = {}
        
        Object.keys(m.values).forEach(key => {
          const current = m.values[key]
          const previous = previousVersion.values[key]
          
          if (current !== null && previous !== null) {
            const difference = parseFloat((current - previous).toFixed(2))
            const percentage = previous > 0 ? parseFloat(((difference / previous) * 100).toFixed(1)) : null
            
            differences[key] = {
              current,
              previous,
              difference,
              percentage
            }
          } else {
            differences[key] = {
              current,
              previous,
              difference: null,
              percentage: null
            }
          }
        })
        
        result.previousVersion = {
          version: previousVersion.version,
          measuredAt: previousVersion.measuredAt,
          values: previousVersion.values
        }
        result.differences = differences
      }
    }
    
    return result
  })
  
  return {
    data: measurementsWithComparison,
    total: measurements.length,
    availableSeasons: [...new Set(measurements.map(m => m.season))]
  }
})
