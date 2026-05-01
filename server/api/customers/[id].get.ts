import { getMockCustomerById } from '~/server/data/mockData'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: '缺少客户ID'
    })
  }
  
  await new Promise(resolve => setTimeout(resolve, 200))
  
  const customer = getMockCustomerById(id)
  
  if (!customer) {
    throw createError({
      statusCode: 404,
      statusMessage: '客户不存在'
    })
  }
  
  return {
    data: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      gender: customer.gender,
      birthYear: customer.birthYear,
      avatar: customer.avatar,
      notes: customer.notes,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt
    }
  }
})
