import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始播种示例数据...')

  const categories = [
    {
      code: 'IRON',
      name: '废铁',
      unit: 'kg',
      description: '各类废钢铁料',
      displayOrder: 1
    },
    {
      code: 'COPPER',
      name: '废铜',
      unit: 'kg',
      description: '各类废铜料',
      displayOrder: 2
    },
    {
      code: 'ALUMINUM',
      name: '废铝',
      unit: 'kg',
      description: '各类废铝料',
      displayOrder: 3
    },
    {
      code: 'STAINLESS',
      name: '不锈钢',
      unit: 'kg',
      description: '各类废不锈钢',
      displayOrder: 4
    },
    {
      code: 'PAPER',
      name: '废纸',
      unit: 'kg',
      description: '各类废纸',
      displayOrder: 5
    },
    {
      code: 'PLASTIC',
      name: '废塑料',
      unit: 'kg',
      description: '各类废塑料',
      displayOrder: 6
    }
  ]

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const category of categories) {
    const existingCategory = await prisma.scrapCategory.upsert({
      where: { code: category.code },
      update: {},
      create: {
        name: category.name,
        code: category.code,
        unit: category.unit,
        description: category.description,
        displayOrder: category.displayOrder,
        status: 'ACTIVE'
      }
    })

    let basePrice = 0
    let rebateRules = []

    switch (category.code) {
      case 'IRON':
        basePrice = 2.5
        rebateRules = [
          { minWeight: 1000, maxWeight: 5000, rebateAmount: 0.1, rebateType: 'per_kg' },
          { minWeight: 5000, maxWeight: null, rebateAmount: 0.2, rebateType: 'per_kg' }
        ]
        break
      case 'COPPER':
        basePrice = 45.0
        rebateRules = [
          { minWeight: 500, maxWeight: 2000, rebateAmount: 0.5, rebateType: 'per_kg' },
          { minWeight: 2000, maxWeight: null, rebateAmount: 1.0, rebateType: 'per_kg' }
        ]
        break
      case 'ALUMINUM':
        basePrice = 15.0
        rebateRules = [
          { minWeight: 500, maxWeight: 3000, rebateAmount: 0.3, rebateType: 'per_kg' },
          { minWeight: 3000, maxWeight: null, rebateAmount: 0.5, rebateType: 'per_kg' }
        ]
        break
      case 'STAINLESS':
        basePrice = 12.0
        rebateRules = [
          { minWeight: 500, maxWeight: null, rebateAmount: 0.3, rebateType: 'per_kg' }
        ]
        break
      case 'PAPER':
        basePrice = 1.2
        rebateRules = [
          { minWeight: 2000, maxWeight: 10000, rebateAmount: 0.05, rebateType: 'per_kg' },
          { minWeight: 10000, maxWeight: null, rebateAmount: 0.1, rebateType: 'per_kg' }
        ]
        break
      case 'PLASTIC':
        basePrice = 3.5
        rebateRules = [
          { minWeight: 1000, maxWeight: 5000, rebateAmount: 0.1, rebateType: 'per_kg' },
          { minWeight: 5000, maxWeight: null, rebateAmount: 0.2, rebateType: 'per_kg' }
        ]
        break
    }

    const existingPriceConfig = await prisma.priceConfig.findFirst({
      where: {
        categoryId: existingCategory.id,
        effectiveDate: today
      }
    })

    if (!existingPriceConfig) {
      const priceConfig = await prisma.priceConfig.create({
        data: {
          categoryId: existingCategory.id,
          basePrice,
          effectiveDate: today,
          isActive: true
        }
      })

      for (const rule of rebateRules) {
        await prisma.rebateRule.create({
          data: {
            priceConfigId: priceConfig.id,
            minWeight: rule.minWeight,
            maxWeight: rule.maxWeight,
            rebateAmount: rule.rebateAmount,
            rebateType: rule.rebateType
          }
        })
      }

      console.log(`已创建 ${category.name} 的价格配置: ¥${basePrice}/kg')
    }
  }

  console.log('示例数据播种完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  }
  .finally(async () => {
    await prisma.$disconnect()
  })
