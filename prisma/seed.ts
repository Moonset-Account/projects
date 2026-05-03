import { PrismaClient } from '@prisma/client';
import { addDays, subDays } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('开始 seeding 数据库...');

  // 创建用户
  const admin = await prisma.user.create({
    data: {
      name: '张经理',
      email: 'admin@petcare.com',
      phone: '13800138000',
      role: 'ADMIN',
    },
  });

  const staff1 = await prisma.user.create({
    data: {
      name: '李护理',
      email: 'staff1@petcare.com',
      phone: '13800138001',
      role: 'STAFF',
    },
  });

  const staff2 = await prisma.user.create({
    data: {
      name: '王护理',
      email: 'staff2@petcare.com',
      phone: '13800138002',
      role: 'STAFF',
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      name: '陈女士',
      email: 'owner1@example.com',
      phone: '13900139001',
      role: 'OWNER',
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: '刘先生',
      email: 'owner2@example.com',
      phone: '13900139002',
      role: 'OWNER',
    },
  });

  // 创建房间
  await prisma.room.createMany({
    data: [
      {
        number: 101,
        name: '标准间 A',
        type: 'STANDARD',
        status: 'AVAILABLE',
        description: '舒适的标准间，适合中小型犬猫',
        pricePerDay: 128,
        maxPets: 1,
        features: JSON.stringify(['空调', '24小时监控', '每日清洁', '基础窝具']),
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20clean%20pet%20boarding%20room%20standard%20size%20with%20soft%20bed&image_size=square',
      },
      {
        number: 102,
        name: '标准间 B',
        type: 'STANDARD',
        status: 'OCCUPIED',
        description: '舒适的标准间，适合中小型犬猫',
        pricePerDay: 128,
        maxPets: 1,
        features: JSON.stringify(['空调', '24小时监控', '每日清洁', '基础窝具']),
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cozy%20pet%20room%20with%20blanket%20and%20food%20bowls&image_size=square',
      },
      {
        number: 201,
        name: '豪华间 A',
        type: 'DELUXE',
        status: 'AVAILABLE',
        description: '宽敞豪华间，带独立活动区',
        pricePerDay: 268,
        maxPets: 2,
        features: JSON.stringify(['空调', '24小时监控', '独立活动区', '高级窝具', '每日消毒', '玩具套装']),
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20pet%20suite%20with%20play%20area%20and%20comfortable%20bed&image_size=square',
      },
      {
        number: 202,
        name: '豪华间 B',
        type: 'DELUXE',
        status: 'RESERVED',
        description: '宽敞豪华间，带独立活动区',
        pricePerDay: 268,
        maxPets: 2,
        features: JSON.stringify(['空调', '24小时监控', '独立活动区', '高级窝具', '每日消毒', '玩具套装']),
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20pet%20hotel%20room%20with%20natural%20lighting&image_size=square',
      },
      {
        number: 301,
        name: '总统套房',
        type: 'SUITE',
        status: 'MAINTENANCE',
        description: '顶级套房，带户外露台和专属护理',
        pricePerDay: 588,
        maxPets: 3,
        features: JSON.stringify(['空调', '24小时专人监控', '户外露台', '豪华寝具', '每日SPA护理', '专属玩具', '24小时管家服务']),
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ultra%20luxury%20pet%20suite%20with%20outdoor%20patio&image_size=square',
      },
      {
        number: 302,
        name: '家庭套房',
        type: 'LUXURY',
        status: 'AVAILABLE',
        description: '适合多宠家庭的超大空间',
        pricePerDay: 388,
        maxPets: 4,
        features: JSON.stringify(['中央空调', '24小时监控', '分区活动空间', '多床位配置', '每日深度清洁', '互动玩具区']),
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=spacious%20family%20pet%20room%20with%20multiple%20beds&image_size=square',
      },
    ],
  });

  // 创建宠物
  const pet1 = await prisma.pet.create({
    data: {
      name: '豆豆',
      type: 'DOG',
      breed: '金毛寻回犬',
      age: 3,
      weight: 28.5,
      gender: '公',
      ownerId: owner1.id,
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20golden%20retriever%20portrait&image_size=square',
      notes: '性格温顺，喜欢和人互动，对陌生人友好',
      rabiesVaccineDate: subDays(new Date(), 180),
      dhppVaccineDate: subDays(new Date(), 200),
      otherVaccineNotes: '所有疫苗均在有效期内',
    },
  });

  const pet2 = await prisma.pet.create({
    data: {
      name: '咪咪',
      type: 'CAT',
      breed: '布偶猫',
      age: 2,
      weight: 5.2,
      gender: '母',
      ownerId: owner1.id,
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20ragdoll%20cat%20portrait%20blue%20eyes&image_size=square',
      notes: '比较胆小，需要安静环境，喜欢独处',
      rabiesVaccineDate: subDays(new Date(), 300),
      dhppVaccineDate: subDays(new Date(), 320),
      otherVaccineNotes: '猫三联已接种',
    },
  });

  const pet3 = await prisma.pet.create({
    data: {
      name: '旺财',
      type: 'DOG',
      breed: '柯基',
      age: 4,
      weight: 12.3,
      gender: '公',
      ownerId: owner2.id,
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=adorable%20welsh%20corgi%20portrait%20smiling&image_size=square',
      notes: '活泼好动，食量较大，需要控制饮食',
      rabiesVaccineDate: subDays(new Date(), 60),
      dhppVaccineDate: subDays(new Date(), 80),
      otherVaccineNotes: '疫苗齐全，健康状况良好',
    },
  });

  // 获取所有房间
  const rooms = await prisma.room.findMany();
  const room102 = rooms.find(r => r.number === 102)!;
  const room201 = rooms.find(r => r.number === 201)!;
  const room202 = rooms.find(r => r.number === 202)!;

  // 创建预订
  const today = new Date();
  
  // 正在进行的预订
  const booking1 = await prisma.booking.create({
    data: {
      petId: pet1.id,
      roomId: room102.id,
      ownerId: owner1.id,
      checkInDate: subDays(today, 2),
      checkOutDate: addDays(today, 3),
      status: 'CHECKED_IN',
      totalPrice: 128 * 5,
      depositPaid: 200,
      specialRequests: '希望每天能带他出去多走走，他喜欢玩球',
      feedingInstructions: '每天早中晚各喂一次，每次150g狗粮，不要喂零食',
      medicationInstructions: '无需特殊用药',
    },
  });

  // 即将开始的预订
  const booking2 = await prisma.booking.create({
    data: {
      petId: pet3.id,
      roomId: room202.id,
      ownerId: owner2.id,
      checkInDate: addDays(today, 2),
      checkOutDate: addDays(today, 7),
      status: 'CONFIRMED',
      totalPrice: 268 * 5,
      depositPaid: 500,
      specialRequests: '柯基活泼，需要足够的活动空间，不能让他爬楼梯',
      feedingInstructions: '每天早晚各一次，每次200g，他的肠胃比较敏感',
      medicationInstructions: '每天需要吃一片关节保健品',
    },
  });

  // 已完成的预订（用于历史记录）
  const booking3 = await prisma.booking.create({
    data: {
      petId: pet2.id,
      roomId: room201.id,
      ownerId: owner1.id,
      checkInDate: subDays(today, 14),
      checkOutDate: subDays(today, 7),
      status: 'CHECKED_OUT',
      totalPrice: 268 * 7,
      depositPaid: 500,
      specialRequests: '猫咪比较胆小，请安排在安静的区域',
      feedingInstructions: '每天早晚各一次，每次50g猫粮，喜欢吃罐头',
      medicationInstructions: '无需用药',
    },
  });

  // 创建每日巡检记录
  const checklist1 = await prisma.dailyChecklist.create({
    data: {
      bookingId: booking1.id,
      petId: pet1.id,
      staffId: staff1.id,
      date: subDays(today, 2),
      morningFed: true,
      morningFoodAmount: '150g',
      morningWaterRefilled: true,
      noonFed: true,
      noonFoodAmount: '150g',
      noonWaterRefilled: true,
      eveningFed: true,
      eveningFoodAmount: '150g',
      eveningWaterRefilled: true,
      nightFed: false,
      morningWalk: true,
      morningWalkDuration: 30,
      eveningWalk: true,
      eveningWalkDuration: 45,
      morningBowel: 'NORMAL',
      eveningBowel: 'NORMAL',
      healthStatus: 'NORMAL',
      healthNotes: '精神状态良好，食欲正常',
      hasAbnormality: false,
      completedAt: subDays(today, 2),
    },
  });

  const checklist2 = await prisma.dailyChecklist.create({
    data: {
      bookingId: booking1.id,
      petId: pet1.id,
      staffId: staff2.id,
      date: subDays(today, 1),
      morningFed: true,
      morningFoodAmount: '150g',
      morningWaterRefilled: true,
      noonFed: true,
      noonFoodAmount: '150g',
      noonWaterRefilled: true,
      eveningFed: true,
      eveningFoodAmount: '150g',
      eveningWaterRefilled: true,
      nightFed: false,
      morningWalk: true,
      morningWalkDuration: 35,
      eveningWalk: true,
      eveningWalkDuration: 50,
      morningBowel: 'NORMAL',
      eveningBowel: 'SOFT',
      healthStatus: 'MILD_ISSUE',
      healthNotes: '傍晚排便略软，可能是今天吃了点草',
      hasAbnormality: true,
      abnormalityDescription: '排便偏软，已观察，无其他异常',
      completedAt: subDays(today, 1),
    },
  });

  const checklist3 = await prisma.dailyChecklist.create({
    data: {
      bookingId: booking1.id,
      petId: pet1.id,
      staffId: null,
      date: today,
      morningFed: true,
      morningFoodAmount: '150g',
      morningWaterRefilled: true,
      noonFed: false,
      noonWaterRefilled: false,
      eveningFed: false,
      eveningWaterRefilled: false,
      nightFed: false,
      morningWalk: false,
      eveningWalk: false,
      morningBowel: 'NONE',
      eveningBowel: 'NONE',
      healthStatus: 'NORMAL',
      hasAbnormality: false,
      completedAt: null,
    },
  });

  // 创建照片
  await prisma.photo.createMany({
    data: [
      {
        checklistId: checklist1.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=golden%20retriever%20playing%20with%20ball%20in%20garden&image_size=square',
        caption: '早上在花园玩球',
        isPrimary: true,
      },
      {
        checklistId: checklist1.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dog%20eating%20food%20from%20bowl&image_size=square',
        caption: '早餐吃得很香',
        isPrimary: false,
      },
      {
        checklistId: checklist2.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=golden%20retriever%20sleeping%20on%20soft%20bed&image_size=square',
        caption: '中午午休中',
        isPrimary: true,
      },
      {
        checklistId: checklist2.id,
        url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dog%20walking%20in%20park%20sunset&image_size=square',
        caption: '傍晚散步看日落',
        isPrimary: false,
      },
    ],
  });

  // 创建回传记录
  await prisma.transmission.create({
    data: {
      bookingId: booking1.id,
      checklistId: checklist1.id,
      senderId: staff1.id,
      recipientId: owner1.id,
      content: '豆豆今天状态很好！早上在花园玩得很开心，三餐都正常吃完了，排便也很正常。请放心~',
      status: 'ACKNOWLEDGED',
      sentAt: subDays(today, 2),
      viewedAt: subDays(today, 2),
      acknowledgedAt: subDays(today, 2),
    },
  });

  await prisma.transmission.create({
    data: {
      bookingId: booking1.id,
      checklistId: checklist2.id,
      senderId: staff2.id,
      recipientId: owner1.id,
      content: '豆豆今天也很活泼！早上散步跑了很多，中午睡得很香。傍晚排便有点偏软，我们观察了一下，应该是早上吃了点草的缘故，没有其他异常，请放心。已经给您发了照片~',
      status: 'VIEWED',
      sentAt: subDays(today, 1),
      viewedAt: subDays(today, 1),
    },
  });

  console.log('Seeding 完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
