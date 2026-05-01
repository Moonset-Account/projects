import { mockCustomers } from '~/server/data/mockData'

export default defineEventHandler(async () => {
  await new Promise(resolve => setTimeout(resolve, 300))
  
  return {
    data: mockCustomers.map(c => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      gender: c.gender,
      birthYear: c.birthYear,
      avatar: c.avatar,
      notes: c.notes,
      measurementCount: c.measurements.length,
      patternCount: c.patterns.length,
      orderCount: c.orders.length,
      lastActivity: c.updatedAt,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    })),
    total: mockCustomers.length
  }
})
