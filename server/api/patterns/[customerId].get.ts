import { getMockCustomerById, getMockPatterns } from '~/server/data/mockData'
import type { PatternCategory } from '@prisma/client'

export default defineEventHandler(async (event) => {
  const customerId = getRouterParam(event, 'customerId')
  const query = getQuery(event)
  const category = query.category as PatternCategory | undefined
  const includeModifications = query.includeModifications === 'true'
  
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
  
  const patterns = getMockPatterns(customerId, category)
  
  const timelineEvents = patterns.flatMap(p => {
    const events: Array<{
      id: string
      patternId: string
      patternName: string
      type: 'creation' | 'modification'
      date: string
      title: string
      description: string
      version: number
      modifiedBy: string | null
      changes: Record<string, unknown> | null
    }> = []
    
    if (includeModifications && p.modifications.length > 0) {
      p.modifications.forEach(mod => {
        events.push({
          id: `timeline-${mod.id}`,
          patternId: p.id,
          patternName: p.name,
          type: mod.version === 1 ? 'creation' : 'modification',
          date: mod.modifiedAt,
          title: mod.description,
          description: mod.reason || '',
          version: mod.version,
          modifiedBy: mod.modifiedBy,
          changes: mod.changes
        })
      })
    }
    
    return events
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  
  return {
    data: patterns.map(p => ({
      id: p.id,
      customerId: p.customerId,
      name: p.name,
      code: p.code,
      category: p.category,
      season: p.season,
      version: p.version,
      description: p.description,
      fileUrl: p.fileUrl,
      fileName: p.fileName,
      fileType: p.fileType,
      fileSize: p.fileSize ? p.fileSize.toString() : null,
      fabricConsumption: p.fabricConsumption,
      fabricType: p.fabricType,
      fabricWidth: p.fabricWidth,
      liningConsumption: p.liningConsumption,
      interfacingConsumption: p.interfacingConsumption,
      isLatest: p.isLatest,
      status: p.status,
      tags: p.tags,
      modificationCount: p.modifications.length,
      modifications: includeModifications ? p.modifications : undefined,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    })),
    total: patterns.length,
    timeline: includeModifications ? timelineEvents : undefined,
    availableCategories: [...new Set(patterns.map(p => p.category))]
  }
})
