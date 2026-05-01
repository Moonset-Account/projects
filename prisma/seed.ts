import { PrismaClient, PackageType, OrderStatus, DeliveryStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create packages
  await prisma.package.createMany({
    data: [
      {
        type: PackageType.BASIC,
        name: '基础祭扫',
        description: '为您的爱宠提供清洁、献花和简单祈福仪式',
        price: 199.00,
        features: [
          '骨灰位清洁整理',
          '鲜花一束',
          '祈福蜡烛',
          '3张现场照片',
          '基础服务报告'
        ],
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=peaceful%20pet%20memorial%20garden%20with%20flowers%20and%20soft%20lighting&image_size=square_hd'
      },
      {
        type: PackageType.STANDARD,
        name: '标准祭扫',
        description: '包含完整的祭扫仪式、专属寄语和视频记录',
        price: 399.00,
        features: [
          '骨灰位深度清洁保养',
          '精选花束（可指定品种）',
          '定制祈福寄语卡',
          '10张高清照片',
          '1分钟现场视频',
          '完整服务报告',
          '纪念日提醒服务'
        ],
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=serene%20pet%20memorial%20ceremony%20with%20candles%20and%20flowers&image_size=square_hd'
      },
      {
        type: PackageType.PREMIUM,
        name: '尊享祭扫',
        description: '全程视频直播、专属司仪、个性化定制服务',
        price: 699.00,
        features: [
          '骨灰位专业养护',
          '豪华花艺布置',
          '专属司仪主持仪式',
          '30分钟视频直播',
          '完整视频记录（5分钟精剪）',
          '20张专业摄影',
          '个性化纪念品',
          '年度纪念日服务',
          'VIP专属客服'
        ],
        imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20pet%20memorial%20service%20with%20professional%20setup%20and%20lighting&image_size=square_hd'
      }
    ],
  });

  // Create a sample user
  const user = await prisma.user.create({
    data: {
      name: '张小姐',
      email: 'zhang@example.com',
      phone: '13800138000',
      password: 'hashed_password_placeholder'
    }
  });

  // Create a sample pet
  const pet = await prisma.pet.create({
    data: {
      name: '豆豆',
      species: '狗',
      breed: '金毛寻回犬',
      birthDate: new Date('2015-03-15'),
      passingDate: new Date('2023-08-20'),
      avatarUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20golden%20retriever%20dog%20portrait%20warm%20smile&image_size=square_hd',
      ownerId: user.id
    }
  });

  // Get packages
  const packages = await prisma.package.findMany();
  const standardPackage = packages.find(p => p.type === PackageType.STANDARD);

  // Create sample orders
  if (standardPackage) {
    // Completed order with delivery
    const completedOrder = await prisma.order.create({
      data: {
        status: OrderStatus.COMPLETED,
        scheduledDate: new Date('2024-01-15'),
        timeSlot: '10:00-10:30',
        message: '请帮我给豆豆唱一首它最喜欢的歌，告诉它我们都很想念它。',
        totalPrice: standardPackage.price,
        userId: user.id,
        petId: pet.id,
        packageId: standardPackage.id
      }
    });

    // Create delivery for completed order
    const delivery = await prisma.delivery.create({
      data: {
        status: DeliveryStatus.DELIVERED,
        description: '祭扫服务已完成，现场温馨而庄重。豆豆的骨灰位已经整理得干干净净，我们为它献上了美丽的鲜花，点燃了祈福蜡烛。',
        deliveredAt: new Date('2024-01-15T11:00:00'),
        orderId: completedOrder.id
      }
    });

    // Create media items
    await prisma.mediaItem.createMany({
      data: [
        {
          type: 'image',
          url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20pet%20memorial%20site%20with%20sunflowers%20and%20soft%20morning%20light&image_size=square_hd',
          thumbnailUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20pet%20memorial%20site%20with%20sunflowers%20and%20soft%20morning%20light&image_size=square',
          caption: '阳光洒在豆豆的安息之处',
          sortOrder: 1,
          deliveryId: delivery.id
        },
        {
          type: 'image',
          url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20flower%20arrangement%20white%20lilies%20pink%20roses%20peaceful%20setting&image_size=square_hd',
          thumbnailUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20flower%20arrangement%20white%20lilies%20pink%20roses%20peaceful%20setting&image_size=square',
          caption: '为豆豆献上的鲜花',
          sortOrder: 2,
          deliveryId: delivery.id
        },
        {
          type: 'image',
          url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lit%20candles%20in%20memorial%20peaceful%20warm%20glow%20spiritual%20atmosphere&image_size=square_hd',
          thumbnailUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lit%20candles%20in%20memorial%20peaceful%20warm%20glow%20spiritual%20atmosphere&image_size=square',
          caption: '祈福蜡烛，照亮通往天堂的路',
          sortOrder: 3,
          deliveryId: delivery.id
        },
        {
          type: 'image',
          url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handwritten%20message%20card%20with%20love%20and%20warmth%20memorial%20tribute&image_size=square_hd',
          thumbnailUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handwritten%20message%20card%20with%20love%20and%20warmth%20memorial%20tribute&image_size=square',
          caption: '您的寄语卡已放置',
          sortOrder: 4,
          deliveryId: delivery.id
        }
      ]
    });

    // Create a review
    await prisma.review.create({
      data: {
        rating: 5,
        comment: '非常感谢你们的用心服务！看到豆豆的安息之处被照料得如此好，我感到无比欣慰。照片和视频都拍得很专业，让我感觉仿佛亲临现场。谢谢你们给予我这份心灵的慰藉。',
        orderId: completedOrder.id,
        userId: user.id
      }
    });

    // Create pending order
    await prisma.order.create({
      data: {
        status: OrderStatus.CONFIRMED,
        scheduledDate: new Date('2024-04-05'),
        timeSlot: '14:00-14:30',
        message: '清明节，想为豆豆再做一次祭扫。请帮我多放一些它最爱的小零食在旁边。',
        totalPrice: standardPackage.price,
        userId: user.id,
        petId: pet.id,
        packageId: standardPackage.id
      }
    });
  }

  // Create memorial dates
  await prisma.memorial.createMany({
    data: [
      {
        title: '豆豆的生日',
        content: '3月15日是豆豆的生日，记得为它祝福',
        date: new Date('2024-03-15'),
        petId: pet.id
      },
      {
        title: '忌日',
        content: '2023年8月20日，豆豆离开了我们',
        date: new Date('2024-08-20'),
        petId: pet.id
      }
    ]
  });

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
