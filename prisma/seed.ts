import { PrismaClient, PickupStatus, PickupType, MaterialStatus } from '@prisma/client'

const prisma = new PrismaClient()

const departments = ['生产部', '加工部', '质检部', '仓储部', '维修部']

const employeeNames = [
  { name: '张三', department: '生产部', position: '生产主管' },
  { name: '李四', department: '生产部', position: '操作工' },
  { name: '王五', department: '加工部', position: '数控操作员' },
  { name: '赵六', department: '加工部', position: '铣床工' },
  { name: '钱七', department: '质检部', position: '质检员' },
  { name: '孙八', department: '仓储部', position: '仓管员' },
  { name: '周九', department: '维修部', position: '设备维修' },
  { name: '吴十', department: '生产部', position: '操作工' }
]

const materialCategories = ['模具钢', '不锈钢', '铝合金', '铜材', '塑料', '刀具', '量具', '耗材']

const materials = [
  { name: '模具钢A3', category: '模具钢', unit: 'kg', stock: 1500, minStock: 100, barcode: 'MAT-001-001' },
  { name: '模具钢P20', category: '模具钢', unit: 'kg', stock: 850, minStock: 80, barcode: 'MAT-001-002' },
  { name: '模具钢S136', category: '模具钢', unit: 'kg', stock: 420, minStock: 50, barcode: 'MAT-001-003' },
  { name: '不锈钢304', category: '不锈钢', unit: 'kg', stock: 2100, minStock: 200, barcode: 'MAT-002-001' },
  { name: '不锈钢316L', category: '不锈钢', unit: 'kg', stock: 980, minStock: 100, barcode: 'MAT-002-002' },
  { name: '铝合金6061', category: '铝合金', unit: 'kg', stock: 1250, minStock: 150, barcode: 'MAT-003-001' },
  { name: '铝合金7075', category: '铝合金', unit: 'kg', stock: 620, minStock: 80, barcode: 'MAT-003-002' },
  { name: '紫铜T2', category: '铜材', unit: 'kg', stock: 450, minStock: 60, barcode: 'MAT-004-001' },
  { name: '黄铜H62', category: '铜材', unit: 'kg', stock: 780, minStock: 80, barcode: 'MAT-004-002' },
  { name: 'POM聚甲醛', category: '塑料', unit: 'kg', stock: 320, minStock: 50, barcode: 'MAT-005-001' },
  { name: 'PC聚碳酸酯', category: '塑料', unit: 'kg', stock: 180, minStock: 40, barcode: 'MAT-005-002' },
  { name: '立铣刀Φ10', category: '刀具', unit: '支', stock: 45, minStock: 20, barcode: 'MAT-006-001' },
  { name: '立铣刀Φ8', category: '刀具', unit: '支', stock: 62, minStock: 30, barcode: 'MAT-006-002' },
  { name: '钻头Φ5', category: '刀具', unit: '支', stock: 38, minStock: 25, barcode: 'MAT-006-003' },
  { name: '千分尺0-25mm', category: '量具', unit: '把', stock: 12, minStock: 5, barcode: 'MAT-007-001' },
  { name: '游标卡尺0-150mm', category: '量具', unit: '把', stock: 25, minStock: 10, barcode: 'MAT-007-002' },
  { name: '切削液', category: '耗材', unit: '桶', stock: 18, minStock: 10, barcode: 'MAT-008-001' },
  { name: '防锈油', category: '耗材', unit: '桶', stock: 8, minStock: 8, barcode: 'MAT-008-002' },
  { name: '砂纸800#', category: '耗材', unit: '张', stock: 120, minStock: 100, barcode: 'MAT-008-003' },
  { name: '打磨片', category: '耗材', unit: '片', stock: 250, minStock: 200, barcode: 'MAT-008-004' }
]

const bomData = [
  {
    bomCode: 'BOM-2026-001',
    productName: '汽车保险杠模具',
    items: [
      { materialIdx: 0, quantity: 500 },
      { materialIdx: 1, quantity: 300 },
      { materialIdx: 11, quantity: 5 },
      { materialIdx: 16, quantity: 2 }
    ]
  },
  {
    bomCode: 'BOM-2026-002',
    productName: '家电外壳模具',
    items: [
      { materialIdx: 0, quantity: 400 },
      { materialIdx: 2, quantity: 150 },
      { materialIdx: 3, quantity: 200 },
      { materialIdx: 12, quantity: 8 },
      { materialIdx: 17, quantity: 3 }
    ]
  },
  {
    bomCode: 'BOM-2026-003',
    productName: '电子精密零件',
    items: [
      { materialIdx: 4, quantity: 100 },
      { materialIdx: 5, quantity: 80 },
      { materialIdx: 7, quantity: 50 },
      { materialIdx: 13, quantity: 10 },
      { materialIdx: 14, quantity: 2 }
    ]
  },
  {
    bomCode: 'BOM-2026-004',
    productName: '塑料配件成型',
    items: [
      { materialIdx: 9, quantity: 120 },
      { materialIdx: 10, quantity: 60 },
      { materialIdx: 16, quantity: 4 },
      { materialIdx: 18, quantity: 50 }
    ]
  }
]

function getMaterialStatus(stock: number, minStock: number): MaterialStatus {
  if (stock <= 0) return 'OUT_OF_STOCK'
  if (stock <= minStock) return 'LOW_STOCK'
  return 'IN_STOCK'
}

function generateOrderNo(index: number): string {
  const date = new Date()
  const dateStr = date.getFullYear().toString() +
    (date.getMonth() + 1).toString().padStart(2, '0') +
    date.getDate().toString().padStart(2, '0')
  return `LL${dateStr}${(index + 1).toString().padStart(4, '0')}`
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

async function main() {
  console.log('开始清理现有数据...')
  
  await prisma.$executeRaw`TRUNCATE TABLE "AuditLog" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "UnusualRecord" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "InventoryLog" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "PickupItem" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "PickupOrder" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "BOMItem" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "BOM" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "Material" CASCADE`
  await prisma.$executeRaw`TRUNCATE TABLE "Employee" CASCADE`

  console.log('创建员工数据...')
  const createdEmployees: any[] = []
  for (let i = 0; i < employeeNames.length; i++) {
    const emp = employeeNames[i]
    const employee = await prisma.employee.create({
      data: {
        employeeId: `EMP${(i + 1).toString().padStart(4, '0')}`,
        name: emp.name,
        department: emp.department,
        position: emp.position,
        isActive: true
      }
    })
    createdEmployees.push(employee)
  }

  console.log('创建物料数据...')
  const createdMaterials: any[] = []
  for (let i = 0; i < materials.length; i++) {
    const mat = materials[i]
    const material = await prisma.material.create({
      data: {
        materialCode: `MAT${(i + 1).toString().padStart(6, '0')}`,
        barcode: mat.barcode,
        name: mat.name,
        category: mat.category,
        unit: mat.unit,
        stock: mat.stock,
        minStock: mat.minStock,
        status: getMaterialStatus(mat.stock, mat.minStock),
        description: `${mat.category} - ${mat.name}`
      }
    })
    createdMaterials.push(material)
  }

  console.log('创建BOM数据...')
  const createdBOMs: any[] = []
  for (const bom of bomData) {
    const createdBOM = await prisma.bOM.create({
      data: {
        bomCode: bom.bomCode,
        productName: bom.productName,
        description: `${bom.productName} 物料清单`,
        isActive: true
      }
    })
    createdBOMs.push(createdBOM)

    for (let i = 0; i < bom.items.length; i++) {
      const item = bom.items[i]
      await prisma.bOMItem.create({
        data: {
          bomId: createdBOM.id,
          materialId: createdMaterials[item.materialIdx].id,
          quantity: item.quantity,
          sequence: i + 1
        }
      })
    }
  }

  console.log('创建领料单数据...')
  const statuses: PickupStatus[] = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'REJECTED']
  const types: PickupType[] = ['NORMAL', 'NORMAL', 'NORMAL', 'NORMAL', 'EMERGENCY', 'REPLACEMENT']
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  for (let i = 0; i < 35; i++) {
    const orderStatus = statuses[i % statuses.length]
    const orderType = types[i % types.length]
    const employee = createdEmployees[Math.floor(Math.random() * createdEmployees.length)]
    const bom = createdBOMs[Math.floor(Math.random() * createdBOMs.length)]
    const createdAt = randomDate(thirtyDaysAgo, now)
    
    const itemCount = Math.floor(Math.random() * 5) + 1
    const usedMaterialIndices = new Set<number>()
    const orderItems: any[] = []

    for (let j = 0; j < itemCount; j++) {
      let matIdx: number
      do {
        matIdx = Math.floor(Math.random() * createdMaterials.length)
      } while (usedMaterialIndices.has(matIdx) && usedMaterialIndices.size < createdMaterials.length)
      
      usedMaterialIndices.add(matIdx)
      const material = createdMaterials[matIdx]
      const requestedQty = Math.floor(Math.random() * 50) + 5
      const issuedQty = orderStatus === 'COMPLETED' ? requestedQty - Math.floor(Math.random() * 5) : undefined
      const returnedQty = orderStatus === 'COMPLETED' ? Math.floor(Math.random() * 3) : 0

      orderItems.push({
        materialId: material.id,
        material,
        requestedQty,
        approvedQty: orderStatus === 'APPROVED' || orderStatus === 'IN_PROGRESS' || orderStatus === 'COMPLETED' ? requestedQty : undefined,
        actualIssuedQty: issuedQty,
        returnedQty,
        unit: material.unit
      })
    }

    const totalQuantity = orderItems.reduce((sum, item) => sum + item.requestedQty, 0)
    const actualQuantity = orderStatus === 'COMPLETED' 
      ? orderItems.reduce((sum, item) => sum + (item.actualIssuedQty || 0), 0)
      : undefined

    const pickupOrder = await prisma.pickupOrder.create({
      data: {
        orderNo: generateOrderNo(i),
        type: orderType,
        status: orderStatus,
        employeeId: employee.id,
        bomId: Math.random() > 0.3 ? bom.id : null,
        totalQuantity,
        actualQuantity,
        remark: i % 3 === 0 ? `${orderType === 'EMERGENCY' ? '紧急领料 - ' : ''}生产计划#${Math.floor(Math.random() * 1000) + 1}` : null,
        exceptionNote: orderStatus === 'REJECTED' ? '库存不足，请核实后重新申请' : null,
        approvedBy: orderStatus === 'APPROVED' || orderStatus === 'IN_PROGRESS' || orderStatus === 'COMPLETED' 
          ? createdEmployees[0].id 
          : null,
        approvedAt: orderStatus === 'APPROVED' || orderStatus === 'IN_PROGRESS' || orderStatus === 'COMPLETED' 
          ? new Date(createdAt.getTime() + Math.random() * 4 * 60 * 60 * 1000)
          : null,
        completedAt: orderStatus === 'COMPLETED' 
          ? new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000)
          : null,
        createdAt,
        updatedAt: new Date()
      }
    })

    for (const item of orderItems) {
      await prisma.pickupItem.create({
        data: {
          pickupId: pickupOrder.id,
          materialId: item.materialId,
          requestedQty: item.requestedQty,
          approvedQty: item.approvedQty,
          actualIssuedQty: item.actualIssuedQty,
          returnedQty: item.returnedQty,
          unit: item.unit
        }
      })
    }

    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entityType: 'PickupOrder',
        entityId: pickupOrder.id,
        operatorId: employee.id,
        operatorName: employee.name,
        newValue: JSON.stringify({
          orderNo: pickupOrder.orderNo,
          type: orderType,
          status: orderStatus,
          itemCount: orderItems.length
        })
      }
    })
  }

  console.log('创建异常记录数据...')
  const unusualTypes = ['HIGH_LOSS', 'FREQUENT_PICKUP', 'OVER_REQUEST', 'LOW_STOCK_ALERT']
  
  for (let i = 0; i < 8; i++) {
    const employee = createdEmployees[Math.floor(Math.random() * createdEmployees.length)]
    const material = createdMaterials[Math.floor(Math.random() * createdMaterials.length)]
    const type = unusualTypes[i % unusualTypes.length]
    const isHandled = i >= 5

    let description = ''
    let data: any = {}

    switch (type) {
      case 'HIGH_LOSS':
        const lossRate = Math.floor(Math.random() * 20) + 15
        description = `物料损耗率超过阈值 (${lossRate}%)`
        data = { lossRate, threshold: 10, period: '近30天' }
        break
      case 'FREQUENT_PICKUP':
        const freq = Math.floor(Math.random() * 5) + 8
        description = `频繁领料 (${freq}次/天)`
        data = { frequency: freq, threshold: 5, date: new Date().toISOString().split('T')[0] }
        break
      case 'OVER_REQUEST':
        const overQty = Math.floor(Math.random() * 30) + 20
        description = `超额申请 (超过定额${overQty}%)`
        data = { overQty, bomQty: 100, requestedQty: 100 + overQty }
        break
      case 'LOW_STOCK_ALERT':
        description = `库存低于安全线 (当前: ${material.stock}, 最低: ${material.minStock})`
        data = { currentStock: material.stock, minStock: material.minStock, materialName: material.name }
        break
    }

    await prisma.unusualRecord.create({
      data: {
        type,
        description,
        materialId: Math.random() > 0.3 ? material.id : null,
        operatorId: Math.random() > 0.2 ? employee.id : null,
        data,
        isHandled,
        handledBy: isHandled ? createdEmployees[0].id : null,
        handledAt: isHandled ? new Date() : null,
        handleNote: isHandled ? '已核实情况，属正常损耗/需求' : null
      }
    })
  }

  console.log('示例数据创建完成！')
  console.log('\n=== 数据统计 ===')
  console.log(`员工数量: ${employeeNames.length}`)
  console.log(`物料数量: ${materials.length}`)
  console.log(`BOM数量: ${bomData.length}`)
  console.log(`领料单数量: 35`)
  console.log(`异常记录数量: 8`)
}

main()
  .catch((e) => {
    console.error('数据种子执行失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
