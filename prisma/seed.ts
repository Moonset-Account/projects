import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始播种示例数据...');

  // 清空现有数据
  await prisma.inventoryTransaction.deleteMany({});
  await prisma.wastageRecord.deleteMany({});
  await prisma.purchaseRecord.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.bouquetRecipeItem.deleteMany({});
  await prisma.bouquetRecipe.deleteMany({});
  await prisma.flowerMaterial.deleteMany({});
  await prisma.supplier.deleteMany({});

  console.log('✅ 数据清理完成');

  // 创建供货商
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        name: '云南鲜花基地',
        contact: '王经理',
        phone: '13800138001',
        email: 'yunnan@flowers.com',
        address: '云南省昆明市呈贡区斗南花卉市场',
        note: '主要供应玫瑰、百合等鲜切花',
      },
    }),
    prisma.supplier.create({
      data: {
        name: '荷兰进口花卉',
        contact: '李总',
        phone: '13900139002',
        email: 'holland@flowers.com',
        address: '上海市浦东新区外高桥保税区',
        note: '进口郁金香、绣球等高端花材',
      },
    }),
    prisma.supplier.create({
      data: {
        name: '本地绿植批发',
        contact: '张老板',
        phone: '13700137003',
        email: 'local@plants.com',
        address: '北京市朝阳区莱太花卉市场',
        note: '供应叶材、配草、绿植等',
      },
    }),
  ]);

  console.log('✅ 供货商数据创建完成');

  // 创建花材
  const flowerMaterials = await Promise.all([
    prisma.flowerMaterial.create({
      data: {
        name: '红玫瑰',
        category: '鲜切花',
        unit: '枝',
        minStockLevel: 50,
        currentStock: 80,
        unitPrice: 2.5,
        supplierId: suppliers[0].id,
        note: '卡罗拉品种，A级',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '粉玫瑰',
        category: '鲜切花',
        unit: '枝',
        minStockLevel: 50,
        currentStock: 60,
        unitPrice: 2.8,
        supplierId: suppliers[0].id,
        note: '戴安娜品种',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '白玫瑰',
        category: '鲜切花',
        unit: '枝',
        minStockLevel: 30,
        currentStock: 25,
        unitPrice: 3.0,
        supplierId: suppliers[0].id,
        note: '坦尼克品种',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '百合',
        category: '鲜切花',
        unit: '枝',
        minStockLevel: 20,
        currentStock: 35,
        unitPrice: 8.0,
        supplierId: suppliers[0].id,
        note: '西伯利亚白百合',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '郁金香',
        category: '鲜切花',
        unit: '枝',
        minStockLevel: 30,
        currentStock: 15,
        unitPrice: 5.0,
        supplierId: suppliers[1].id,
        note: '荷兰进口',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '绣球',
        category: '鲜切花',
        unit: '枝',
        minStockLevel: 15,
        currentStock: 12,
        unitPrice: 12.0,
        supplierId: suppliers[1].id,
        note: '荷兰进口蓝色绣球',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '尤加利叶',
        category: '叶材',
        unit: '扎',
        minStockLevel: 20,
        currentStock: 40,
        unitPrice: 15.0,
        supplierId: suppliers[2].id,
        note: '圆叶尤加利',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '满天星',
        category: '配花',
        unit: '扎',
        minStockLevel: 25,
        currentStock: 18,
        unitPrice: 20.0,
        supplierId: suppliers[2].id,
        note: '白色满天星',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '黄莺',
        category: '配花',
        unit: '扎',
        minStockLevel: 20,
        currentStock: 30,
        unitPrice: 10.0,
        supplierId: suppliers[2].id,
        note: '配花常用',
      },
    }),
    prisma.flowerMaterial.create({
      data: {
        name: '包装纸',
        category: '包装材料',
        unit: '张',
        minStockLevel: 100,
        currentStock: 200,
        unitPrice: 1.5,
        supplierId: suppliers[2].id,
        note: '韩式包装纸',
      },
    }),
  ]);

  console.log('✅ 花材数据创建完成');

  // 创建花束配方
  const recipes = await Promise.all([
    prisma.bouquetRecipe.create({
      data: {
        name: '经典红玫瑰花束',
        description: '11朵红玫瑰，搭配尤加利叶和满天星',
        price: 199.0,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20red%20rose%20bouquet%20with%20eucalyptus%20elegant%20floral%20arrangement%20professional%20photography&image_size=square',
        items: {
          create: [
            { flowerMaterialId: flowerMaterials[0].id, quantity: 11, note: '主花' },
            { flowerMaterialId: flowerMaterials[6].id, quantity: 1, note: '配叶' },
            { flowerMaterialId: flowerMaterials[7].id, quantity: 0.5, note: '配花' },
            { flowerMaterialId: flowerMaterials[9].id, quantity: 3, note: '包装' },
          ],
        },
      },
    }),
    prisma.bouquetRecipe.create({
      data: {
        name: '粉色恋人花束',
        description: '19朵粉玫瑰，浪漫温馨',
        price: 299.0,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=romantic%20pink%20rose%20bouquet%20soft%20romantic%20lighting%20professional%20florist%20arrangement&image_size=square',
        items: {
          create: [
            { flowerMaterialId: flowerMaterials[1].id, quantity: 19, note: '主花' },
            { flowerMaterialId: flowerMaterials[6].id, quantity: 1.5, note: '配叶' },
            { flowerMaterialId: flowerMaterials[8].id, quantity: 1, note: '配花' },
            { flowerMaterialId: flowerMaterials[9].id, quantity: 4, note: '包装' },
          ],
        },
      },
    }),
    prisma.bouquetRecipe.create({
      data: {
        name: '百年好合花篮',
        description: '6朵百合搭配玫瑰，适合婚礼和祝寿',
        price: 399.0,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20white%20lily%20flower%20basket%20arrangement%20with%20roses%20wedding%20celebration&image_size=square',
        items: {
          create: [
            { flowerMaterialId: flowerMaterials[3].id, quantity: 6, note: '主花' },
            { flowerMaterialId: flowerMaterials[0].id, quantity: 6, note: '配花' },
            { flowerMaterialId: flowerMaterials[6].id, quantity: 2, note: '配叶' },
            { flowerMaterialId: flowerMaterials[7].id, quantity: 1, note: '点缀' },
          ],
        },
      },
    }),
    prisma.bouquetRecipe.create({
      data: {
        name: '蓝色梦幻花束',
        description: '进口绣球搭配郁金香，高端定制',
        price: 599.0,
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20blue%20hydrangea%20and%20tulip%20bouquet%20premium%20imported%20flowers%20elegant%20design&image_size=square',
        items: {
          create: [
            { flowerMaterialId: flowerMaterials[5].id, quantity: 3, note: '主花' },
            { flowerMaterialId: flowerMaterials[4].id, quantity: 10, note: '配花' },
            { flowerMaterialId: flowerMaterials[6].id, quantity: 1, note: '配叶' },
            { flowerMaterialId: flowerMaterials[9].id, quantity: 5, note: '包装' },
          ],
        },
      },
    }),
  ]);

  console.log('✅ 花束配方数据创建完成');

  // 创建进货记录
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  await Promise.all([
    prisma.purchaseRecord.create({
      data: {
        flowerMaterialId: flowerMaterials[0].id,
        supplierId: suppliers[0].id,
        quantity: 100,
        unitPrice: 2.5,
        totalPrice: 250.0,
        purchaseDate: weekAgo,
        batchNumber: 'YN20260425001',
        note: '节假日备货',
      },
    }),
    prisma.purchaseRecord.create({
      data: {
        flowerMaterialId: flowerMaterials[1].id,
        supplierId: suppliers[0].id,
        quantity: 80,
        unitPrice: 2.8,
        totalPrice: 224.0,
        purchaseDate: threeDaysAgo,
        batchNumber: 'YN20260429001',
        note: '补充库存',
      },
    }),
    prisma.purchaseRecord.create({
      data: {
        flowerMaterialId: flowerMaterials[3].id,
        supplierId: suppliers[0].id,
        quantity: 50,
        unitPrice: 8.0,
        totalPrice: 400.0,
        purchaseDate: yesterday,
        batchNumber: 'YN20260501001',
        note: '520节日备货',
      },
    }),
    prisma.purchaseRecord.create({
      data: {
        flowerMaterialId: flowerMaterials[6].id,
        supplierId: suppliers[2].id,
        quantity: 50,
        unitPrice: 15.0,
        totalPrice: 750.0,
        purchaseDate: yesterday,
        batchNumber: 'BJ20260501001',
        note: '叶材补货',
      },
    }),
  ]);

  console.log('✅ 进货记录数据创建完成');

  // 创建订单
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const urgentTime = new Date(today);
  urgentTime.setHours(urgentTime.getHours() + 4);

  await Promise.all([
    prisma.order.create({
      data: {
        orderNumber: 'ORD202605020001',
        customerName: '张先生',
        customerPhone: '13800138001',
        customerAddress: '北京市朝阳区建国路88号',
        customerNote: '请在卡片上写：生日快乐，我爱你',
        totalAmount: 199.0,
        deliveryTime: tomorrow,
        status: 'CONFIRMED',
        isUrgent: false,
        labelPrinted: false,
        items: {
          create: [
            {
              bouquetRecipeId: recipes[0].id,
              quantity: 1,
              unitPrice: 199.0,
              note: '经典红玫瑰',
            },
          ],
        },
      },
    }),
    prisma.order.create({
      data: {
        orderNumber: 'ORD202605020002',
        customerName: '李女士',
        customerPhone: '13900139002',
        customerAddress: '北京市海淀区中关村大街1号',
        customerNote: '520惊喜，需要保密配送',
        totalAmount: 299.0,
        deliveryTime: dayAfter,
        status: 'PENDING',
        isUrgent: false,
        labelPrinted: false,
        items: {
          create: [
            {
              bouquetRecipeId: recipes[1].id,
              quantity: 1,
              unitPrice: 299.0,
              note: '粉色恋人',
            },
          ],
        },
      },
    }),
    prisma.order.create({
      data: {
        orderNumber: 'ORD202605020003',
        customerName: '王经理',
        customerPhone: '13700137003',
        customerAddress: '北京市西城区金融街7号',
        customerNote: '公司周年庆典用花，需要发票',
        totalAmount: 798.0,
        deliveryTime: urgentTime,
        status: 'PREPARING',
        isUrgent: true,
        labelPrinted: true,
        items: {
          create: [
            {
              bouquetRecipeId: recipes[2].id,
              quantity: 2,
              unitPrice: 399.0,
              note: '百年好合花篮 x 2',
            },
          ],
        },
      },
    }),
    prisma.order.create({
      data: {
        orderNumber: 'ORD202605020004',
        customerName: '赵小姐',
        customerPhone: '13600136004',
        customerAddress: '北京市东城区王府井大街88号',
        customerNote: '高端定制，用于求婚',
        totalAmount: 599.0,
        deliveryTime: tomorrow,
        status: 'READY',
        isUrgent: false,
        labelPrinted: true,
        items: {
          create: [
            {
              bouquetRecipeId: recipes[3].id,
              quantity: 1,
              unitPrice: 599.0,
              note: '蓝色梦幻',
            },
          ],
        },
      },
    }),
  ]);

  console.log('✅ 订单数据创建完成');

  // 创建损耗记录
  await prisma.wastageRecord.create({
    data: {
      flowerMaterialId: flowerMaterials[0].id,
      quantity: 5,
      reason: '花瓣发黄',
      wastageDate: yesterday,
      note: '运输过程中受损',
    },
  });

  console.log('✅ 损耗记录数据创建完成');

  console.log('');
  console.log('🎉 所有示例数据播种完成！');
  console.log('');
  console.log('📊 数据统计：');
  console.log(`   - 供货商: ${suppliers.length} 家`);
  console.log(`   - 花材: ${flowerMaterials.length} 种`);
  console.log(`   - 花束配方: ${recipes.length} 个`);
  console.log('');
  console.log('🚀 可以启动开发服务器了：npm run dev');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
