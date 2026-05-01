import prisma from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const {
      recordId,
      customerName,
      customerPhone,
      idCardNo,
      bankName,
      bankAccount,
      paymentMethod,
      operatorName,
      notes
    } = body
    
    const weighingRecord = await prisma.weighingRecord.findUnique({
      where: { id: recordId }
    })
    
    if (!weighingRecord) {
      return {
        success: false,
        error: '过磅记录不存在'
      }
    }
    
    const existingSettlement = await prisma.settlement.findFirst({
      where: {
        recordId,
        status: {
          notIn: ['CANCELLED']
        }
      }
    })
    
    if (existingSettlement) {
      return {
        success: false,
        error: '该过磅记录已有未取消的结算单'
      }
    }
    
    const settlementNo = `S${Date.now().toString().slice(-10)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
    
    const settlement = await prisma.settlement.create({
      data: {
        settlementNo,
        recordId,
        customerName,
        customerPhone,
        idCardNo,
        bankName,
        bankAccount,
        totalWeight: weighingRecord.netWeight,
        totalAmount: weighingRecord.totalAmount,
        rebateAmount: weighingRecord.rebateAmount,
        finalAmount: weighingRecord.finalAmount,
        paymentMethod,
        operatorName,
        notes,
        status: 'DRAFT'
      },
      include: {
        weighingRecord: {
          include: {
            category: true
          }
        }
      }
    })
    
    return {
      success: true,
      data: settlement,
      message: '结算单创建成功'
    }
  } catch (error) {
    console.error('Error creating settlement:', error)
    return {
      success: false,
      error: '创建结算单失败'
    }
  }
})
