import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("开始创建示例数据...");

  // 创建学生
  const students = await prisma.student.createMany({
    data: [
      {
        name: "小明",
        age: 7,
        gender: "男",
        parentName: "王妈妈",
        parentPhone: "13800138001",
        avatarUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%207%20year%20old%20Chinese%20boy%20portrait%20cartoon%20style%20for%20school%20profile&image_size=square",
      },
      {
        name: "小红",
        age: 6,
        gender: "女",
        parentName: "李妈妈",
        parentPhone: "13800138002",
        avatarUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%206%20year%20old%20Chinese%20girl%20portrait%20cartoon%20style%20for%20school%20profile&image_size=square",
      },
      {
        name: "小华",
        age: 8,
        gender: "男",
        parentName: "张爸爸",
        parentPhone: "13800138003",
        avatarUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%208%20year%20old%20Chinese%20boy%20portrait%20cartoon%20style%20for%20school%20profile&image_size=square",
      },
      {
        name: "小美",
        age: 7,
        gender: "女",
        parentName: "刘妈妈",
        parentPhone: "13800138004",
        avatarUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%207%20year%20old%20Chinese%20girl%20portrait%20cartoon%20style%20for%20school%20profile&image_size=square",
      },
    ],
  });

  console.log(`创建了 ${students.count} 个学生`);

  // 创建课程
  const courses = await prisma.course.createMany({
    data: [
      {
        name: "创意绘画基础班",
        description: "适合6-8岁儿童，培养创造力和基本绘画技能",
        tags: "基础,创意,绘画",
        materials: "水彩笔,蜡笔,画纸,铅笔",
      },
      {
        name: "色彩探索班",
        description: "学习色彩搭配和应用，适合有一定基础的孩子",
        tags: "色彩,进阶,探索",
        materials: "水彩颜料,调色盘,画笔,素描纸",
      },
      {
        name: "手工艺术班",
        description: "动手能力培养，折纸、泥塑、剪纸等",
        tags: "手工,动手,创意",
        materials: "彩纸,剪刀,胶水,橡皮泥",
      },
      {
        name: "素描进阶班",
        description: "专业素描技巧训练，适合8岁以上儿童",
        tags: "素描,专业,进阶",
        materials: "铅笔,橡皮,素描纸,画板",
      },
    ],
  });

  console.log(`创建了 ${courses.count} 个课程`);

  // 获取创建的学生和课程的ID
  const createdStudents = await prisma.student.findMany();
  const createdCourses = await prisma.course.findMany();

  // 创建报名记录
  const enrollments = await prisma.enrollment.createMany({
    data: [
      {
        studentId: createdStudents[0].id,
        courseId: createdCourses[0].id,
        status: "ACTIVE",
        startDate: new Date("2026-03-01"),
      },
      {
        studentId: createdStudents[1].id,
        courseId: createdCourses[0].id,
        status: "ACTIVE",
        startDate: new Date("2026-03-01"),
      },
      {
        studentId: createdStudents[2].id,
        courseId: createdCourses[1].id,
        status: "RENEWAL_PENDING",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-04-30"),
      },
      {
        studentId: createdStudents[3].id,
        courseId: createdCourses[2].id,
        status: "COMPLETED",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-03-31"),
      },
      {
        studentId: createdStudents[0].id,
        courseId: createdCourses[1].id,
        status: "ACTIVE",
        startDate: new Date("2026-04-01"),
      },
    ],
  });

  console.log(`创建了 ${enrollments.count} 个报名记录`);

  // 创建作品
  const artworks = await prisma.artwork.createMany({
    data: [
      // 小明的作品
      {
        title: "我的小花园",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Colorful%20children%27s%20drawing%20of%20a%20garden%20with%20flowers%20and%20sun%20bright%20colors%20kid%20art%20style&image_size=square",
        description: "这是小明画的自己家的小花园，有各种颜色的花朵和太阳",
        courseTheme: "自然与生活",
        tags: "花园,花朵,太阳",
        materials: "水彩笔,蜡笔",
        teacherComment: "色彩运用非常丰富，画面充满活力，能看出对生活的热爱。构图上可以再注意一下层次感。",
        isVisibleToParent: true,
        creativity: 85,
        technique: 70,
        expression: 90,
        colorSense: 88,
        composition: 75,
        attention: 80,
        studentId: createdStudents[0].id,
        courseId: createdCourses[0].id,
        createdAt: new Date("2026-03-10"),
      },
      {
        title: "海底世界",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Children%27s%20art%20of%20underwater%20world%20with%20colorful%20fish%20coral%20and%20bubbles%20kid%20drawing%20style&image_size=square",
        description: "想象中的海底世界，有各种鱼类和珊瑚",
        courseTheme: "想象力",
        tags: "海洋,鱼类,珊瑚",
        materials: "水彩颜料,画笔",
        teacherComment: "想象力丰富，色彩搭配和谐。可以尝试更多不同种类的海洋生物。",
        isVisibleToParent: true,
        creativity: 92,
        technique: 75,
        expression: 88,
        colorSense: 85,
        composition: 78,
        attention: 85,
        studentId: createdStudents[0].id,
        courseId: createdCourses[0].id,
        createdAt: new Date("2026-03-17"),
      },
      {
        title: "我的梦想家",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Child%27s%20drawing%20of%20a%20dream%20house%20with%20rainbow%20roof%20and%20magical%20windows%20colorful%20kid%20art&image_size=square",
        description: "小明想象中的未来房子",
        courseTheme: "未来与梦想",
        tags: "房子,梦想,彩虹",
        materials: "蜡笔,彩铅",
        teacherComment: null,
        isVisibleToParent: false,
        creativity: 88,
        technique: 72,
        expression: 85,
        colorSense: 80,
        composition: 70,
        attention: 75,
        studentId: createdStudents[0].id,
        courseId: createdCourses[1].id,
        createdAt: new Date("2026-04-05"),
      },

      // 小红的作品
      {
        title: "漂亮的蝴蝶",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Girl%27s%20drawing%20of%20a%20beautiful%20colorful%20butterfly%20on%20a%20flower%20pink%20purple%20pastel%20colors%20kid%20art&image_size=square",
        description: "小红最喜欢蝴蝶了，画了一只漂亮的彩色蝴蝶",
        courseTheme: "自然与生活",
        tags: "蝴蝶,花朵,色彩",
        materials: "水彩笔,彩铅",
        teacherComment: "蝴蝶的翅膀画得非常漂亮，色彩过渡自然。可以多观察真实蝴蝶的形态。",
        isVisibleToParent: true,
        creativity: 80,
        technique: 82,
        expression: 78,
        colorSense: 90,
        composition: 75,
        attention: 88,
        studentId: createdStudents[1].id,
        courseId: createdCourses[0].id,
        createdAt: new Date("2026-03-08"),
      },
      {
        title: "我的小公主",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Little%20girl%27s%20drawing%20of%20a%20princess%20in%20pink%20dress%20with%20crown%20cute%20cartoon%20style%20children%27s%20art&image_size=square",
        description: "小红想象中的自己是一位美丽的公主",
        courseTheme: "自我表达",
        tags: "公主,梦想,粉色",
        materials: "蜡笔,水彩笔",
        teacherComment: "人物形象可爱，色彩选择体现了自己的喜好。可以尝试更多的姿势和表情。",
        isVisibleToParent: true,
        creativity: 78,
        technique: 75,
        expression: 88,
        colorSense: 85,
        composition: 72,
        attention: 82,
        studentId: createdStudents[1].id,
        courseId: createdCourses[0].id,
        createdAt: new Date("2026-03-22"),
      },

      // 小华的作品
      {
        title: "神秘的森林",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Boy%27s%20drawing%20of%20a%20mysterious%20forest%20with%20tall%20trees%20and%20hidden%20animals%20green%20tones%20kid%20art&image_size=square",
        description: "小华画的一片神秘森林，里面藏着许多小动物",
        courseTheme: "自然探索",
        tags: "森林,神秘,动物",
        materials: "水彩颜料,彩铅",
        teacherComment: "画面氛围营造得很好，神秘感十足。色彩层次丰富，动物的位置安排巧妙。",
        isVisibleToParent: true,
        creativity: 90,
        technique: 85,
        expression: 82,
        colorSense: 88,
        composition: 85,
        attention: 80,
        studentId: createdStudents[2].id,
        courseId: createdCourses[1].id,
        createdAt: new Date("2026-01-15"),
      },
      {
        title: "宇宙飞船",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Child%27s%20drawing%20of%20a%20colorful%20spaceship%20flying%20in%20outer%20space%20with%20stars%20and%20planets%20kid%20science%20fiction%20art&image_size=square",
        description: "小华梦想驾驶宇宙飞船探索太空",
        courseTheme: "科学与想象",
        tags: "太空,宇宙飞船,梦想",
        materials: "蜡笔,水彩笔",
        teacherComment: "想象力非常丰富，宇宙飞船的设计很有创意。可以加入更多太空元素如小行星、流星等。",
        isVisibleToParent: true,
        creativity: 95,
        technique: 78,
        expression: 90,
        colorSense: 82,
        composition: 75,
        attention: 85,
        studentId: createdStudents[2].id,
        courseId: createdCourses[1].id,
        createdAt: new Date("2026-02-05"),
      },
      {
        title: "我的机器人朋友",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Boy%27s%20drawing%20of%20a%20friendly%20robot%20with%20colorful%20lights%20and%20mechanical%20parts%20cartoon%20style%20children%27s%20art&image_size=square",
        description: "小华想要一个机器人朋友",
        courseTheme: "科技与未来",
        tags: "机器人,科技,朋友",
        materials: "彩铅,马克笔",
        teacherComment: "机器人形象可爱，机械结构画得很细致。色彩搭配可以更加大胆一些。",
        isVisibleToParent: false,
        creativity: 88,
        technique: 80,
        expression: 85,
        colorSense: 75,
        composition: 78,
        attention: 82,
        studentId: createdStudents[2].id,
        courseId: createdCourses[1].id,
        createdAt: new Date("2026-03-20"),
      },

      // 小美的作品
      {
        title: "可爱的小猫",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Girl%27s%20handmade%20paper%20craft%20of%20a%20cute%20cat%20colorful%20origami%20style%20children%27s%20art&image_size=square",
        description: "小美用纸做的可爱小猫",
        courseTheme: "手工创造",
        tags: "折纸,猫咪,手工",
        materials: "彩纸,胶水,剪刀",
        teacherComment: "折纸做得非常精致，小猫的形象可爱。可以尝试更复杂的折纸造型。",
        isVisibleToParent: true,
        creativity: 75,
        technique: 88,
        expression: 80,
        colorSense: 82,
        composition: 78,
        attention: 90,
        studentId: createdStudents[3].id,
        courseId: createdCourses[2].id,
        createdAt: new Date("2026-01-20"),
      },
      {
        title: "彩虹太阳花",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Child%27s%20clay%20sculpture%20of%20a%20colorful%20rainbow%20sunflower%20playdough%20art%20bright%20colors%20children%27s%20craft&image_size=square",
        description: "用橡皮泥做的彩虹太阳花",
        courseTheme: "手工创造",
        tags: "橡皮泥,太阳花,彩虹",
        materials: "橡皮泥,工具刀",
        teacherComment: "色彩选择很有创意，橡皮泥的质感表现得很好。可以尝试更多不同的花朵造型。",
        isVisibleToParent: true,
        creativity: 82,
        technique: 85,
        expression: 78,
        colorSense: 88,
        composition: 75,
        attention: 85,
        studentId: createdStudents[3].id,
        courseId: createdCourses[2].id,
        createdAt: new Date("2026-02-15"),
      },
      {
        title: "我的小房子",
        imageUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Children%27s%20paper%20craft%20house%20with%20colorful%20roof%20and%20windows%20handmade%20origami%20style%20kid%20art&image_size=square",
        description: "折纸做的小房子",
        courseTheme: "手工创造",
        tags: "折纸,房子,手工",
        materials: "彩纸,胶水",
        teacherComment: "房子的结构很完整，门窗设计有创意。可以尝试做出立体效果。",
        isVisibleToParent: true,
        creativity: 78,
        technique: 82,
        expression: 75,
        colorSense: 80,
        composition: 80,
        attention: 88,
        studentId: createdStudents[3].id,
        courseId: createdCourses[2].id,
        createdAt: new Date("2026-03-10"),
      },
    ],
  });

  console.log(`创建了 ${artworks.count} 个作品`);

  // 获取创建的作品ID
  const createdArtworks = await prisma.artwork.findMany();

  // 创建家长反馈
  const feedbacks = await prisma.parentFeedback.createMany({
    data: [
      {
        content: "看到小明的进步非常开心，老师的点评也很专业，感谢老师的用心教导！",
        rating: 5,
        artworkId: createdArtworks[0].id,
        studentId: createdStudents[0].id,
      },
      {
        content: "海底世界这幅画想象力太丰富了，色彩搭配也很好看。",
        rating: 5,
        artworkId: createdArtworks[1].id,
        studentId: createdStudents[0].id,
      },
      {
        content: "小红画的蝴蝶真漂亮，老师的指导让她进步很大。",
        rating: 5,
        artworkId: createdArtworks[3].id,
        studentId: createdStudents[1].id,
      },
      {
        content: "小华的森林画得很有意境，看得出他很用心。",
        rating: 5,
        artworkId: createdArtworks[5].id,
        studentId: createdStudents[2].id,
      },
      {
        content: "宇宙飞船的创意太棒了，儿子说长大要当宇航员！",
        rating: 5,
        artworkId: createdArtworks[6].id,
        studentId: createdStudents[2].id,
      },
      {
        content: "小美的手工进步很大，折纸越来越精致了。",
        rating: 5,
        artworkId: createdArtworks[8].id,
        studentId: createdStudents[3].id,
      },
    ],
  });

  console.log(`创建了 ${feedbacks.count} 个家长反馈`);
  console.log("示例数据创建完成！");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
