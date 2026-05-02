import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { startOfWeek, addDays, format } from 'date-fns';

const prisma = new PrismaClient();

const serializeArray = (arr: string[]): string => JSON.stringify(arr);

const Role = {
  TEACHER: 'TEACHER',
  PARENT: 'PARENT',
};

const AttendanceStatus = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  LEAVE: 'LEAVE',
  LATE: 'LATE',
};

const LeaveStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

const MealType = {
  BREAKFAST: 'BREAKFAST',
  LUNCH: 'LUNCH',
  DINNER: 'DINNER',
  SNACK: 'SNACK',
};

async function main() {
  console.log('开始播种数据...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  const teacher1 = await prisma.user.upsert({
    where: { email: 'teacher1@kindergarten.com' },
    update: {},
    create: {
      name: '李老师',
      email: 'teacher1@kindergarten.com',
      password: hashedPassword,
      role: Role.TEACHER,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60',
    },
  });

  const parent1 = await prisma.user.upsert({
    where: { email: 'parent1@parent.com' },
    update: {},
    create: {
      name: '王小明妈妈',
      email: 'parent1@parent.com',
      password: hashedPassword,
      role: Role.PARENT,
    },
  });

  const parent2 = await prisma.user.upsert({
    where: { email: 'parent2@parent.com' },
    update: {},
    create: {
      name: '张小红爸爸',
      email: 'parent2@parent.com',
      password: hashedPassword,
      role: Role.PARENT,
    },
  });

  const class1 = await prisma.class.upsert({
    where: { id: 'class-sun' },
    update: {},
    create: {
      id: 'class-sun',
      name: '太阳班',
      teacherId: teacher1.id,
    },
  });

  const class2 = await prisma.class.upsert({
    where: { id: 'class-moon' },
    update: {},
    create: {
      id: 'class-moon',
      name: '月亮班',
    },
  });

  const children = [
    {
      id: 'child-xiaoming',
      name: '王小明',
      avatar: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=150&auto=format&fit=crop&q=60',
      classId: class1.id,
      parentId: parent1.id,
      allergies: serializeArray(['花生', '鸡蛋']),
    },
    {
      id: 'child-xiaohong',
      name: '张小红',
      avatar: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=150&auto=format&fit=crop&q=60',
      classId: class1.id,
      parentId: parent2.id,
      allergies: serializeArray([]),
    },
    {
      id: 'child-xiaogang',
      name: '李小刚',
      avatar: 'https://images.unsplash.com/photo-1516528387618-afa90b13e000?w=150&auto=format&fit=crop&q=60',
      classId: class1.id,
      parentId: parent1.id,
      allergies: serializeArray(['牛奶']),
    },
    {
      id: 'child-xiaoli',
      name: '王小丽',
      avatar: 'https://images.unsplash.com/photo-1508341591423-4347099e1f19?w=150&auto=format&fit=crop&q=60',
      classId: class1.id,
      parentId: parent2.id,
      allergies: serializeArray([]),
    },
    {
      id: 'child-xiaoming2',
      name: '刘明',
      avatar: 'https://images.unsplash.com/photo-1531123414780-f742f2b7ec90?w=150&auto=format&fit=crop&q=60',
      classId: class2.id,
      parentId: parent1.id,
      allergies: serializeArray([]),
    },
  ];

  for (const child of children) {
    await prisma.child.upsert({
      where: { id: child.id },
      update: {},
      create: child,
    });
  }

  const today = new Date();
  const yesterday = addDays(today, -1);

  const attendanceRecords = [
    { childId: 'child-xiaoming', date: today, status: AttendanceStatus.PRESENT },
    { childId: 'child-xiaohong', date: today, status: AttendanceStatus.PRESENT },
    { childId: 'child-xiaogang', date: today, status: AttendanceStatus.LEAVE },
    { childId: 'child-xiaoli', date: today, status: AttendanceStatus.LATE },
    { childId: 'child-xiaoming', date: yesterday, status: AttendanceStatus.PRESENT },
    { childId: 'child-xiaohong', date: yesterday, status: AttendanceStatus.ABSENT },
    { childId: 'child-xiaogang', date: yesterday, status: AttendanceStatus.PRESENT },
    { childId: 'child-xiaoli', date: yesterday, status: AttendanceStatus.PRESENT },
  ];

  for (const record of attendanceRecords) {
    await prisma.attendance.upsert({
      where: { date_childId: { date: record.date, childId: record.childId } },
      update: { status: record.status },
      create: record,
    });
  }

  await prisma.leaveApplication.upsert({
    where: { id: 'leave-1' },
    update: {},
    create: {
      id: 'leave-1',
      childId: 'child-xiaogang',
      parentId: parent1.id,
      startDate: addDays(today, -1),
      endDate: today,
      reason: '孩子感冒发烧，需要在家休息',
      type: '病假',
      status: LeaveStatus.APPROVED,
      approverId: teacher1.id,
      approveRemark: '好的，注意休息',
    },
  });

  await prisma.leaveApplication.upsert({
    where: { id: 'leave-2' },
    update: {},
    create: {
      id: 'leave-2',
      childId: 'child-xiaoming',
      parentId: parent1.id,
      startDate: addDays(today, 2),
      endDate: addDays(today, 3),
      reason: '家庭出游',
      type: '事假',
      status: LeaveStatus.PENDING,
    },
  });

  const thisWeekStart = startOfWeek(today, { weekStartsOn: 1 });
  const lastWeekStart = addDays(thisWeekStart, -7);

  const mealWeekThis = await prisma.mealWeek.upsert({
    where: { id: 'meal-week-this' },
    update: {},
    create: {
      id: 'meal-week-this',
      weekStart: thisWeekStart,
      isCurrent: true,
      isPublished: true,
    },
  });

  const mealWeekLast = await prisma.mealWeek.upsert({
    where: { id: 'meal-week-last' },
    update: {},
    create: {
      id: 'meal-week-last',
      weekStart: lastWeekStart,
      isCurrent: false,
      isPublished: true,
    },
  });

  const mealTemplates = [
    {
      mealType: MealType.BREAKFAST,
      name: '营养早餐',
      description: '为孩子们准备的健康早餐',
      ingredients: serializeArray(['牛奶', '面包', '鸡蛋']),
      nutrients: serializeArray(['高蛋白', '高钙', '维生素A']),
      allergens: serializeArray(['牛奶', '鸡蛋', '麦麸']),
    },
    {
      mealType: MealType.LUNCH,
      name: '丰盛午餐',
      description: '均衡营养的午餐',
      ingredients: serializeArray(['米饭', '红烧肉', '清炒青菜', '番茄蛋汤']),
      nutrients: serializeArray(['膳食纤维', '蛋白质', '维生素C']),
      allergens: serializeArray(['鸡蛋']),
    },
    {
      mealType: MealType.DINNER,
      name: '清淡晚餐',
      description: '易消化的晚餐',
      ingredients: serializeArray(['小米粥', '包子', '凉拌黄瓜']),
      nutrients: serializeArray(['维生素B', '碳水化合物']),
      allergens: serializeArray(['麦麸']),
    },
    {
      mealType: MealType.SNACK,
      name: '午后点心',
      description: '补充能量的小点心',
      ingredients: serializeArray(['苹果', '饼干', '酸奶']),
      nutrients: serializeArray(['维生素C', '益生菌']),
      allergens: serializeArray(['牛奶', '麦麸']),
    },
  ];

  const dayNames = ['周一', '周二', '周三', '周四', '周五'];
  const foodVariations = [
    { breakfast: '牛奶燕麦粥 + 小馒头', lunch: '清蒸鲈鱼 + 西兰花 + 紫菜汤', dinner: '蔬菜面条', snack: '香蕉 + 小蛋糕' },
    { breakfast: '豆浆 + 豆沙包', lunch: '宫保鸡丁 + 土豆丝 + 玉米羹', dinner: '杂粮粥 + 蒸饺', snack: '橙子 + 曲奇' },
    { breakfast: '南瓜小米粥 + 鸡蛋饼', lunch: '糖醋排骨 + 胡萝卜 + 冬瓜汤', dinner: '番茄鸡蛋面', snack: '草莓 + 泡芙' },
    { breakfast: '八宝粥 + 鲜肉包', lunch: '红烧狮子头 + 芦笋 + 豆腐汤', dinner: '菜肉馄饨', snack: '猕猴桃 + 松饼' },
    { breakfast: '蔬菜粥 + 花卷', lunch: '茄汁大虾 + 秋葵 + 丝瓜汤', dinner: '炸酱面', snack: '哈密瓜 + 蛋挞' },
  ];

  for (let dayOfWeek = 0; dayOfWeek < 5; dayOfWeek++) {
    const variation = foodVariations[dayOfWeek];
    const dayMeals = [
      { ...mealTemplates[0], name: variation.breakfast, description: `${dayNames[dayOfWeek]}早餐` },
      { ...mealTemplates[1], name: variation.lunch, description: `${dayNames[dayOfWeek]}午餐` },
      { ...mealTemplates[2], name: variation.dinner, description: `${dayNames[dayOfWeek]}晚餐` },
      { ...mealTemplates[3], name: variation.snack, description: `${dayNames[dayOfWeek]}点心` },
    ];

    for (let mealIndex = 0; mealIndex < dayMeals.length; mealIndex++) {
      const meal = dayMeals[mealIndex];
      await prisma.meal.upsert({
        where: { id: `meal-this-${dayOfWeek}-${mealIndex}` },
        update: {},
        create: {
          id: `meal-this-${dayOfWeek}-${mealIndex}`,
          weekId: mealWeekThis.id,
          dayOfWeek,
          mealType: meal.mealType,
          name: meal.name,
          description: meal.description,
          ingredients: meal.ingredients,
          nutrients: meal.nutrients,
          allergens: meal.allergens,
        },
      });

      await prisma.meal.upsert({
        where: { id: `meal-last-${dayOfWeek}-${mealIndex}` },
        update: {},
        create: {
          id: `meal-last-${dayOfWeek}-${mealIndex}`,
          weekId: mealWeekLast.id,
          dayOfWeek,
          mealType: meal.mealType,
          name: meal.name,
          description: `${dayNames[dayOfWeek]}${meal.mealType === MealType.BREAKFAST ? '早餐' : meal.mealType === MealType.LUNCH ? '午餐' : meal.mealType === MealType.DINNER ? '晚餐' : '点心'}（上周）`,
          ingredients: meal.ingredients,
          nutrients: meal.nutrients,
          allergens: meal.allergens,
        },
      });
    }
  }

  console.log('数据播种完成！');
  console.log('\n测试账户：');
  console.log('教师账号: teacher1@kindergarten.com / 密码: 123456');
  console.log('家长账号1: parent1@parent.com / 密码: 123456');
  console.log('家长账号2: parent2@parent.com / 密码: 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
