import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.purchaseItem.deleteMany({});
  await prisma.dailyForecast.deleteMany({});
  await prisma.dishIngredient.deleteMany({});
  await prisma.alternativeIngredient.deleteMany({});
  await prisma.ingredientAllergen.deleteMany({});
  await prisma.dish.deleteMany({});
  await prisma.ingredient.deleteMany({});
  await prisma.allergen.deleteMany({});

  // Allergens
  const allergens = await prisma.allergen.createManyAndReturn({
    data: [
      { name: '麸质', nameEn: 'Gluten', icon: '🌾', description: '小麦、大麦、黑麦及其制品' },
      { name: '乳制品', nameEn: 'Dairy', icon: '🥛', description: '牛奶、奶酪、黄油等乳制品' },
      { name: '坚果', nameEn: 'Nuts', icon: '🥜', description: '花生、杏仁、核桃等坚果' },
      { name: '海鲜', nameEn: 'Seafood', icon: '🦐', description: '鱼类、贝类、甲壳类海鲜' },
      { name: '蛋类', nameEn: 'Eggs', icon: '🥚', description: '鸡蛋、鸭蛋及其制品' },
      { name: '大豆', nameEn: 'Soy', icon: '🫘', description: '大豆、豆腐、酱油等豆制品' },
      { name: '芝麻', nameEn: 'Sesame', icon: '🌼', description: '芝麻、芝麻油等芝麻制品' },
      { name: '芥末', nameEn: 'Mustard', icon: '🟡', description: '芥末籽、芥末酱等芥末制品' },
    ],
  });

  const allergenMap = Object.fromEntries(allergens.map(a => [a.name, a]));

  // Ingredients
  const ingredients = await prisma.ingredient.createManyAndReturn({
    data: [
      { name: '高筋面粉', nameEn: 'Bread Flour', category: '主食/淀粉', unit: 'kg', unitPrice: 8.5, currentStock: 25.5, minStockThreshold: 10 },
      { name: '低筋面粉', nameEn: 'Cake Flour', category: '主食/淀粉', unit: 'kg', unitPrice: 9.2, currentStock: 18.3, minStockThreshold: 8 },
      { name: '鸡蛋', nameEn: 'Eggs', category: '蛋类', unit: '个', unitPrice: 1.5, currentStock: 120, minStockThreshold: 50 },
      { name: '全脂牛奶', nameEn: 'Whole Milk', category: '乳制品', unit: 'L', unitPrice: 12.8, currentStock: 15.5, minStockThreshold: 6 },
      { name: '黄油', nameEn: 'Butter', category: '乳制品', unit: 'g', unitPrice: 0.08, currentStock: 2500, minStockThreshold: 1000 },
      { name: '白砂糖', nameEn: 'Granulated Sugar', category: '调味品', unit: 'kg', unitPrice: 6.5, currentStock: 30, minStockThreshold: 12 },
      { name: '食盐', nameEn: 'Salt', category: '调味品', unit: 'g', unitPrice: 0.01, currentStock: 5000, minStockThreshold: 2000 },
      { name: '橄榄油', nameEn: 'Olive Oil', category: '油脂', unit: 'L', unitPrice: 45, currentStock: 8, minStockThreshold: 3 },
      { name: '菜籽油', nameEn: 'Rapeseed Oil', category: '油脂', unit: 'L', unitPrice: 18, currentStock: 12, minStockThreshold: 5 },
      { name: '鸡胸肉', nameEn: 'Chicken Breast', category: '肉类', unit: 'kg', unitPrice: 32, currentStock: 15, minStockThreshold: 6 },
      { name: '牛肉', nameEn: 'Beef', category: '肉类', unit: 'kg', unitPrice: 68, currentStock: 8, minStockThreshold: 4 },
      { name: '猪五花肉', nameEn: 'Pork Belly', category: '肉类', unit: 'kg', unitPrice: 45, currentStock: 10, minStockThreshold: 5 },
      { name: '三文鱼', nameEn: 'Salmon', category: '海鲜', unit: 'kg', unitPrice: 120, currentStock: 6, minStockThreshold: 3 },
      { name: '虾', nameEn: 'Shrimp', category: '海鲜', unit: 'kg', unitPrice: 58, currentStock: 8, minStockThreshold: 4 },
      { name: '西兰花', nameEn: 'Broccoli', category: '蔬菜', unit: 'kg', unitPrice: 12, currentStock: 15, minStockThreshold: 6 },
      { name: '胡萝卜', nameEn: 'Carrot', category: '蔬菜', unit: 'kg', unitPrice: 6.5, currentStock: 20, minStockThreshold: 8 },
      { name: '洋葱', nameEn: 'Onion', category: '蔬菜', unit: 'kg', unitPrice: 5, currentStock: 25, minStockThreshold: 10 },
      { name: '大蒜', nameEn: 'Garlic', category: '蔬菜', unit: 'kg', unitPrice: 8, currentStock: 12, minStockThreshold: 5 },
      { name: '番茄', nameEn: 'Tomato', category: '蔬菜', unit: 'kg', unitPrice: 7.5, currentStock: 18, minStockThreshold: 8 },
      { name: '生菜', nameEn: 'Lettuce', category: '蔬菜', unit: 'kg', unitPrice: 8, currentStock: 12, minStockThreshold: 5 },
      { name: '芝士', nameEn: 'Cheese', category: '乳制品', unit: 'g', unitPrice: 0.12, currentStock: 3000, minStockThreshold: 1200 },
      { name: '淡奶油', nameEn: 'Heavy Cream', category: '乳制品', unit: 'mL', unitPrice: 0.035, currentStock: 5000, minStockThreshold: 2000 },
      { name: '巧克力', nameEn: 'Chocolate', category: '甜品', unit: 'g', unitPrice: 0.08, currentStock: 2000, minStockThreshold: 800 },
      { name: '酵母', nameEn: 'Yeast', category: '发酵', unit: 'g', unitPrice: 0.02, currentStock: 500, minStockThreshold: 200 },
      { name: '生抽', nameEn: 'Light Soy Sauce', category: '调味品', unit: 'mL', unitPrice: 0.012, currentStock: 8000, minStockThreshold: 3000 },
      { name: '酱油', nameEn: 'Soy Sauce', category: '调味品', unit: 'mL', unitPrice: 0.015, currentStock: 5000, minStockThreshold: 2000 },
      { name: '花生', nameEn: 'Peanuts', category: '坚果', unit: 'g', unitPrice: 0.025, currentStock: 1500, minStockThreshold: 600 },
      { name: '芝麻', nameEn: 'Sesame Seeds', category: '香料', unit: 'g', unitPrice: 0.03, currentStock: 1000, minStockThreshold: 400 },
    ],
  });

  const ingredientMap = Object.fromEntries(ingredients.map(i => [i.name, i]));

  // Link ingredients to allergens
  const allergenLinks = [
    { ingredient: '高筋面粉', allergens: ['麸质'] },
    { ingredient: '低筋面粉', allergens: ['麸质'] },
    { ingredient: '鸡蛋', allergens: ['蛋类'] },
    { ingredient: '全脂牛奶', allergens: ['乳制品'] },
    { ingredient: '黄油', allergens: ['乳制品'] },
    { ingredient: '芝士', allergens: ['乳制品'] },
    { ingredient: '淡奶油', allergens: ['乳制品'] },
    { ingredient: '三文鱼', allergens: ['海鲜'] },
    { ingredient: '虾', allergens: ['海鲜'] },
    { ingredient: '生抽', allergens: ['大豆'] },
    { ingredient: '酱油', allergens: ['大豆'] },
    { ingredient: '花生', allergens: ['坚果'] },
    { ingredient: '芝麻', allergens: ['芝麻'] },
  ];

  for (const link of allergenLinks) {
    const ingredient = ingredientMap[link.ingredient];
    if (!ingredient) continue;
    for (const allergenName of link.allergens) {
      const allergen = allergenMap[allergenName];
      if (!allergen) continue;
      await prisma.ingredientAllergen.create({
        data: {
          ingredientId: ingredient.id,
          allergenId: allergen.id,
        },
      });
    }
  }

  // Alternative ingredients
  const alternatives = [
    { original: '黄油', alternative: '菜籽油', conversionRatio: 1, additionalCost: 0, notes: '适合素食替代' },
    { original: '全脂牛奶', alternative: '淡奶油', conversionRatio: 0.8, additionalCost: 5, notes: '更浓郁的风味' },
    { original: '鸡胸肉', alternative: '猪五花肉', conversionRatio: 1, additionalCost: 10, notes: '更丰富的油脂' },
    { original: '橄榄油', alternative: '菜籽油', conversionRatio: 1, additionalCost: -15, notes: '经济型替代' },
    { original: '生抽', alternative: '酱油', conversionRatio: 1.2, additionalCost: 2, notes: '颜色更深' },
  ];

  for (const alt of alternatives) {
    const original = ingredientMap[alt.original];
    const alternative = ingredientMap[alt.alternative];
    if (!original || !alternative) continue;
    await prisma.alternativeIngredient.create({
      data: {
        originalId: original.id,
        alternativeId: alternative.id,
        conversionRatio: alt.conversionRatio,
        additionalCost: alt.additionalCost,
        notes: alt.notes,
      },
    });
  }

  // Dishes
  const dishes = await prisma.dish.createManyAndReturn({
    data: [
      {
        name: '经典牛排',
        nameEn: 'Classic Steak',
        category: '主菜',
        description: '精选优质牛肉，搭配时令蔬菜，火候恰到好处',
        price: 168,
        prepTimeMins: 15,
        cookTimeMins: 20,
        servingSize: 1,
      },
      {
        name: '香煎三文鱼',
        nameEn: 'Pan-Seared Salmon',
        category: '主菜',
        description: '新鲜三文鱼配以柠檬汁和香草，口感鲜嫩',
        price: 138,
        prepTimeMins: 10,
        cookTimeMins: 15,
        servingSize: 1,
      },
      {
        name: '意大利面',
        nameEn: 'Pasta',
        category: '主菜',
        description: '经典番茄肉酱意面，浓郁酱汁裹满每一根面条',
        price: 68,
        prepTimeMins: 10,
        cookTimeMins: 15,
        servingSize: 1,
      },
      {
        name: '凯撒沙拉',
        nameEn: 'Caesar Salad',
        category: '前菜',
        description: '新鲜生菜配帕玛森芝士和自制凯撒酱',
        price: 48,
        prepTimeMins: 10,
        cookTimeMins: 0,
        servingSize: 1,
      },
      {
        name: '法式洋葱汤',
        nameEn: 'French Onion Soup',
        category: '前菜',
        description: '经典法式洋葱汤，配芝士面包片',
        price: 58,
        prepTimeMins: 20,
        cookTimeMins: 45,
        servingSize: 1,
      },
      {
        name: '提拉米苏',
        nameEn: 'Tiramisu',
        category: '甜点',
        description: '经典意式提拉米苏，咖啡与奶油的完美结合',
        price: 45,
        prepTimeMins: 30,
        cookTimeMins: 0,
        servingSize: 1,
      },
      {
        name: '巧克力熔岩蛋糕',
        nameEn: 'Chocolate Lava Cake',
        category: '甜点',
        description: '外酥内软，切开瞬间巧克力流心涌出',
        price: 52,
        prepTimeMins: 15,
        cookTimeMins: 12,
        servingSize: 1,
      },
      {
        name: '炸鸡排汉堡',
        nameEn: 'Fried Chicken Burger',
        category: '主菜',
        description: '酥脆炸鸡排配新鲜蔬菜和特制酱料',
        price: 58,
        prepTimeMins: 10,
        cookTimeMins: 12,
        servingSize: 1,
      },
    ],
  });

  const dishMap = Object.fromEntries(dishes.map(d => [d.name, d]));

  // Dish ingredients
  const dishIngredients = [
    {
      dish: '经典牛排',
      ingredients: [
        { name: '牛肉', quantity: 0.25, notes: '精选菲力' },
        { name: '西兰花', quantity: 0.15, notes: '配菜' },
        { name: '胡萝卜', quantity: 0.1, notes: '配菜' },
        { name: '大蒜', quantity: 0.01, notes: '调味' },
        { name: '橄榄油', quantity: 0.03, notes: '煎制' },
        { name: '食盐', quantity: 5, notes: '调味' },
      ],
    },
    {
      dish: '香煎三文鱼',
      ingredients: [
        { name: '三文鱼', quantity: 0.18, notes: '带皮' },
        { name: '西兰花', quantity: 0.12, notes: '配菜' },
        { name: '柠檬', quantity: 0.1, notes: '提味', isOptional: true },
        { name: '橄榄油', quantity: 0.02, notes: '煎制' },
        { name: '大蒜', quantity: 0.005, notes: '调味' },
        { name: '食盐', quantity: 3, notes: '调味' },
      ],
    },
    {
      dish: '意大利面',
      ingredients: [
        { name: '高筋面粉', quantity: 0.1, notes: '手工面条' },
        { name: '鸡蛋', quantity: 1, notes: '面条用' },
        { name: '番茄', quantity: 0.2, notes: '酱汁' },
        { name: '洋葱', quantity: 0.05, notes: '酱汁' },
        { name: '大蒜', quantity: 0.008, notes: '酱汁' },
        { name: '橄榄油', quantity: 0.025, notes: '酱汁' },
        { name: '生抽', quantity: 10, notes: '调味' },
        { name: '食盐', quantity: 2, notes: '调味' },
      ],
    },
    {
      dish: '凯撒沙拉',
      ingredients: [
        { name: '生菜', quantity: 0.15, notes: '罗马生菜' },
        { name: '芝士', quantity: 20, notes: '帕玛森' },
        { name: '面包糠', quantity: 15, notes: '面包丁', isOptional: true },
        { name: '鸡蛋', quantity: 1, notes: '酱汁' },
        { name: '橄榄油', quantity: 0.03, notes: '酱汁' },
        { name: '大蒜', quantity: 0.003, notes: '酱汁' },
        { name: '食盐', quantity: 1, notes: '调味' },
      ],
    },
    {
      dish: '法式洋葱汤',
      ingredients: [
        { name: '洋葱', quantity: 0.3, notes: '黄洋葱' },
        { name: '黄油', quantity: 30, notes: '炒洋葱' },
        { name: '全脂牛奶', quantity: 0.2, notes: '汤底' },
        { name: '芝士', quantity: 40, notes: '瑞士芝士' },
        { name: '高筋面粉', quantity: 0.02, notes: '面包片' },
        { name: '鸡蛋', quantity: 0.5, notes: '面包片' },
        { name: '食盐', quantity: 3, notes: '调味' },
      ],
    },
    {
      dish: '提拉米苏',
      ingredients: [
        { name: '鸡蛋', quantity: 2, notes: '蛋黄' },
        { name: '白砂糖', quantity: 0.05, notes: '糖浆' },
        { name: '淡奶油', quantity: 0.2, notes: '马斯卡彭替代' },
        { name: '巧克力', quantity: 30, notes: '可可粉' },
        { name: '高筋面粉', quantity: 0.03, notes: '手指饼干' },
        { name: '全脂牛奶', quantity: 0.05, notes: '咖啡液' },
      ],
    },
    {
      dish: '巧克力熔岩蛋糕',
      ingredients: [
        { name: '巧克力', quantity: 80, notes: '黑巧克力70%' },
        { name: '黄油', quantity: 60, notes: '无盐' },
        { name: '鸡蛋', quantity: 2, notes: '全蛋' },
        { name: '白砂糖', quantity: 0.05, notes: '打发用' },
        { name: '低筋面粉', quantity: 0.02, notes: '少量' },
        { name: '淡奶油', quantity: 50, notes: '搭配' },
      ],
    },
    {
      dish: '炸鸡排汉堡',
      ingredients: [
        { name: '鸡胸肉', quantity: 0.15, notes: '去骨' },
        { name: '高筋面粉', quantity: 0.05, notes: '裹粉' },
        { name: '鸡蛋', quantity: 1, notes: '蛋液' },
        { name: '生菜', quantity: 0.05, notes: '夹馅' },
        { name: '番茄', quantity: 0.05, notes: '夹馅' },
        { name: '芝士', quantity: 20, notes: '芝士片' },
        { name: '菜籽油', quantity: 0.05, notes: '油炸' },
        { name: '食盐', quantity: 2, notes: '调味' },
        { name: '生抽', quantity: 5, notes: '腌制' },
        { name: '大蒜', quantity: 0.005, notes: '腌制' },
      ],
    },
  ];

  for (const di of dishIngredients) {
    const dish = dishMap[di.dish];
    if (!dish) continue;
    for (const ing of di.ingredients) {
      const ingredient = ingredientMap[ing.name];
      if (!ingredient) continue;
      await prisma.dishIngredient.create({
        data: {
          dishId: dish.id,
          ingredientId: ingredient.id,
          quantity: ing.quantity,
          notes: ing.notes,
          isOptional: ing.isOptional || false,
        },
      });
    }
  }

  // Daily forecasts for today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const forecasts = [
    { dish: '经典牛排', qty: 25 },
    { dish: '香煎三文鱼', qty: 20 },
    { dish: '意大利面', qty: 40 },
    { dish: '凯撒沙拉', qty: 30 },
    { dish: '法式洋葱汤', qty: 15 },
    { dish: '提拉米苏', qty: 25 },
    { dish: '巧克力熔岩蛋糕', qty: 20 },
    { dish: '炸鸡排汉堡', qty: 35 },
  ];

  for (const fc of forecasts) {
    const dish = dishMap[fc.dish];
    if (!dish) continue;
    await prisma.dailyForecast.create({
      data: {
        dishId: dish.id,
        date: today,
        forecastQty: fc.qty,
        notes: `预估今日销量`,
      },
    });
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
