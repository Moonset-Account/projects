import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始填充示例数据...')

  // 创建咖啡豆
  const ethiopianYirgacheffe = await prisma.coffeeBean.create({
    data: {
      name: '埃塞俄比亚 耶加雪菲 G1',
      origin: '埃塞俄比亚',
      variety: 'Heirloom',
      process: '水洗',
      altitude: '1900-2200m',
      flavorProfile: '花香、柑橘、柠檬茶'
    }
  })

  const colombianSupremo = await prisma.coffeeBean.create({
    data: {
      name: '哥伦比亚 慧兰 Supremo',
      origin: '哥伦比亚',
      variety: 'Castillo, Caturra',
      process: '水洗',
      altitude: '1500-1800m',
      flavorProfile: '坚果、焦糖、巧克力'
    }
  })

  const kenyaAA = await prisma.coffeeBean.create({
    data: {
      name: '肯尼亚 AA 涅里',
      origin: '肯尼亚',
      variety: 'SL28, SL34',
      process: '水洗',
      altitude: '1700-2100m',
      flavorProfile: '黑醋栗、红酒、柑橘'
    }
  })

  console.log('咖啡豆创建完成')

  // 创建烘焙批次1 - 埃塞俄比亚耶加雪菲
  const batch1 = await prisma.roastBatch.create({
    data: {
      batchNumber: 'ETH-2026-001',
      beanId: ethiopianYirgacheffe.id,
      greenWeight: 500,
      roastedWeight: 410,
      weightLossPercent: 18,
      roastDate: new Date('2026-05-01'),
      roasterName: '张师傅',
      ambientTemp: 22,
      humidity: 45,
      notes: '一爆发展良好，保留了花香和柑橘酸质',
      curvePoints: {
        create: [
          { timeSeconds: 0, temperature: 25 },
          { timeSeconds: 30, temperature: 100 },
          { timeSeconds: 60, temperature: 150 },
          { timeSeconds: 90, temperature: 180 },
          { timeSeconds: 120, temperature: 200 },
          { timeSeconds: 150, temperature: 210 },
          { timeSeconds: 180, temperature: 215 },
          { timeSeconds: 210, temperature: 218 },
          { timeSeconds: 240, temperature: 220 },
          { timeSeconds: 270, temperature: 222 },
          { timeSeconds: 300, temperature: 223 },
          { timeSeconds: 330, temperature: 225 },
          { timeSeconds: 360, temperature: 228 },
          { timeSeconds: 390, temperature: 232 },
          { timeSeconds: 420, temperature: 238 },
          { timeSeconds: 450, temperature: 242 },
          { timeSeconds: 480, temperature: 245 },
          { timeSeconds: 510, temperature: 247 },
          { timeSeconds: 540, temperature: 248 },
          { timeSeconds: 570, temperature: 248 },
          { timeSeconds: 600, temperature: 248 }
        ]
      },
      keyNodes: {
        create: [
          { nodeType: 'first_crack_start', timeSeconds: 420, temperature: 238, notes: '一爆开始，声音清脆' },
          { nodeType: 'first_crack_end', timeSeconds: 480, temperature: 245, notes: '一爆结束' },
          { nodeType: 'drop', timeSeconds: 600, temperature: 248, notes: '出炉，浅中烘焙' }
        ]
      }
    }
  })

  // 创建烘焙批次2 - 哥伦比亚
  const batch2 = await prisma.roastBatch.create({
    data: {
      batchNumber: 'COL-2026-001',
      beanId: colombianSupremo.id,
      greenWeight: 500,
      roastedWeight: 395,
      weightLossPercent: 21,
      roastDate: new Date('2026-04-28'),
      roasterName: '张师傅',
      ambientTemp: 24,
      humidity: 50,
      notes: '中深烘焙，发展充分，甜感突出',
      curvePoints: {
        create: [
          { timeSeconds: 0, temperature: 25 },
          { timeSeconds: 30, temperature: 95 },
          { timeSeconds: 60, temperature: 145 },
          { timeSeconds: 90, temperature: 175 },
          { timeSeconds: 120, temperature: 195 },
          { timeSeconds: 150, temperature: 208 },
          { timeSeconds: 180, temperature: 213 },
          { timeSeconds: 210, temperature: 216 },
          { timeSeconds: 240, temperature: 218 },
          { timeSeconds: 270, temperature: 220 },
          { timeSeconds: 300, temperature: 222 },
          { timeSeconds: 330, temperature: 224 },
          { timeSeconds: 360, temperature: 227 },
          { timeSeconds: 390, temperature: 230 },
          { timeSeconds: 420, temperature: 235 },
          { timeSeconds: 450, temperature: 240 },
          { timeSeconds: 480, temperature: 244 },
          { timeSeconds: 510, temperature: 247 },
          { timeSeconds: 540, temperature: 250 },
          { timeSeconds: 570, temperature: 252 },
          { timeSeconds: 600, temperature: 254 },
          { timeSeconds: 630, temperature: 255 },
          { timeSeconds: 660, temperature: 256 }
        ]
      },
      keyNodes: {
        create: [
          { nodeType: 'first_crack_start', timeSeconds: 450, temperature: 240, notes: '一爆开始' },
          { nodeType: 'first_crack_end', timeSeconds: 520, temperature: 248, notes: '一爆结束' },
          { nodeType: 'second_crack_start', timeSeconds: 620, temperature: 255, notes: '二爆隐约开始' },
          { nodeType: 'drop', timeSeconds: 660, temperature: 256, notes: '出炉，中深烘焙' }
        ]
      }
    }
  })

  // 创建烘焙批次3 - 肯尼亚
  const batch3 = await prisma.roastBatch.create({
    data: {
      batchNumber: 'KEN-2026-001',
      beanId: kenyaAA.id,
      greenWeight: 500,
      roastedWeight: 405,
      weightLossPercent: 19,
      roastDate: new Date('2026-04-25'),
      roasterName: '李师傅',
      ambientTemp: 23,
      humidity: 48,
      notes: '浅烘焙，保留明亮酸质和复杂风味',
      curvePoints: {
        create: [
          { timeSeconds: 0, temperature: 25 },
          { timeSeconds: 30, temperature: 105 },
          { timeSeconds: 60, temperature: 155 },
          { timeSeconds: 90, temperature: 185 },
          { timeSeconds: 120, temperature: 205 },
          { timeSeconds: 150, temperature: 212 },
          { timeSeconds: 180, temperature: 216 },
          { timeSeconds: 210, temperature: 218 },
          { timeSeconds: 240, temperature: 220 },
          { timeSeconds: 270, temperature: 221 },
          { timeSeconds: 300, temperature: 223 },
          { timeSeconds: 330, temperature: 226 },
          { timeSeconds: 360, temperature: 229 },
          { timeSeconds: 390, temperature: 233 },
          { timeSeconds: 420, temperature: 237 },
          { timeSeconds: 450, temperature: 241 },
          { timeSeconds: 480, temperature: 244 },
          { timeSeconds: 510, temperature: 246 },
          { timeSeconds: 540, temperature: 247 }
        ]
      },
      keyNodes: {
        create: [
          { nodeType: 'first_crack_start', timeSeconds: 450, temperature: 241, notes: '一爆开始' },
          { nodeType: 'first_crack_end', timeSeconds: 500, temperature: 245, notes: '一爆结束' },
          { nodeType: 'drop', timeSeconds: 540, temperature: 247, notes: '出炉，浅烘焙' }
        ]
      }
    }
  })

  console.log('烘焙批次创建完成')

  // 创建杯测评分
  const cupping1 = await prisma.cuppingScore.create({
    data: {
      batchId: batch1.id,
      cuppingDate: new Date('2026-05-03'),
      cupperName: 'Q-Grader 王评鉴师',
      aroma: 9.0,
      flavor: 9.2,
      aftertaste: 8.8,
      acidity: 9.5,
      body: 8.5,
      uniformity: 10.0,
      cleanCup: 10.0,
      sweetness: 9.0,
      overall: 9.0,
      defects: 0,
      totalScore: 92.0,
      notes: '花香馥郁，茉莉花香明显，酸质明亮，带有柠檬和柑橘的清新感，余韵悠长。',
      flavorTags: {
        create: [
          { name: '茉莉', category: 'floral', intensity: 3 },
          { name: '柠檬', category: 'fruity', intensity: 2 },
          { name: '柑橘', category: 'fruity', intensity: 2 },
          { name: '蜂蜜', category: 'caramel', intensity: 1 }
        ]
      },
      reRoastSuggestion: {
        create: {
          suggestedAction: 'no_action',
          reason: '烘焙曲线完美，风味表现优秀',
          priority: 'low'
        }
      }
    }
  })

  const cupping2 = await prisma.cuppingScore.create({
    data: {
      batchId: batch2.id,
      cuppingDate: new Date('2026-04-30'),
      cupperName: 'Q-Grader 王评鉴师',
      aroma: 8.5,
      flavor: 8.8,
      aftertaste: 8.5,
      acidity: 7.5,
      body: 9.0,
      uniformity: 10.0,
      cleanCup: 10.0,
      sweetness: 9.5,
      overall: 8.5,
      defects: 0,
      totalScore: 89.3,
      notes: '甜感突出，坚果和焦糖风味明显，口感醇厚，适合做意式拼配或单品。',
      flavorTags: {
        create: [
          { name: '坚果', category: 'nutty', intensity: 3 },
          { name: '焦糖', category: 'caramel', intensity: 2 },
          { name: '巧克力', category: 'chocolate', intensity: 2 },
          { name: '红糖', category: 'caramel', intensity: 1 }
        ]
      },
      reRoastSuggestion: {
        create: {
          suggestedAction: 'no_action',
          reason: '烘焙曲线稳定，适合客户需求',
          priority: 'low'
        }
      }
    }
  })

  const cupping3 = await prisma.cuppingScore.create({
    data: {
      batchId: batch3.id,
      cuppingDate: new Date('2026-04-27'),
      cupperName: 'Q-Grader 王评鉴师',
      aroma: 9.2,
      flavor: 9.5,
      aftertaste: 9.0,
      acidity: 9.8,
      body: 8.0,
      uniformity: 10.0,
      cleanCup: 10.0,
      sweetness: 8.8,
      overall: 9.2,
      defects: 0,
      totalScore: 93.5,
      notes: '风味极其复杂，黑醋栗和红酒般的酸质令人印象深刻，层次感强。',
      flavorTags: {
        create: [
          { name: '黑醋栗', category: 'fruity', intensity: 3 },
          { name: '红酒', category: 'fruity', intensity: 2 },
          { name: '柑橘', category: 'fruity', intensity: 2 },
          { name: '茉莉', category: 'floral', intensity: 1 }
        ]
      },
      reRoastSuggestion: {
        create: {
          suggestedAction: 'no_action',
          reason: '精品级表现，保留了产地特色',
          priority: 'low'
        }
      }
    }
  })

  console.log('杯测评分创建完成')

  // 创建库存
  await prisma.inventory.create({
    data: {
      batchId: batch1.id,
      currentWeight: 350,
      reservedWeight: 50,
      status: 'available',
      location: '货架 A-01'
    }
  })

  await prisma.inventory.create({
    data: {
      batchId: batch2.id,
      currentWeight: 300,
      reservedWeight: 100,
      status: 'available',
      location: '货架 A-02'
    }
  })

  await prisma.inventory.create({
    data: {
      batchId: batch3.id,
      currentWeight: 50,
      reservedWeight: 0,
      status: 'low_stock',
      location: '货架 B-01'
    }
  })

  console.log('库存创建完成')

  // 创建订单
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-001',
      customerName: '晨光咖啡馆',
      status: 'confirmed',
      totalAmount: 2800,
      notes: '老客户订单，要求加急发货'
    }
  })

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-002',
      customerName: '精品咖啡工作室',
      status: 'pending',
      totalAmount: 1600,
      notes: '需要提供杯测报告'
    }
  })

  console.log('订单创建完成')

  console.log('✅ 示例数据填充完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
