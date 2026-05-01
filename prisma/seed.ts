import { PrismaClient, UserRole, LessonStatus } from '@prisma/client';
import { addMonths, subDays, format } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('开始播种数据...');

  // 清理现有数据
  await prisma.attachment.deleteMany();
  await prisma.lessonRecord.deleteMany();
  await prisma.lessonPackage.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  // 创建老师
  const teacher = await prisma.user.create({
    data: {
      name: '李老师',
      email: 'teacher@music.com',
      role: UserRole.TEACHER,
      phone: '13800138000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher',
    },
  });

  // 创建家长
  const parent = await prisma.user.create({
    data: {
      name: '王妈妈',
      email: 'parent@music.com',
      role: UserRole.PARENT,
      phone: '13900139000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent',
    },
  });

  // 创建课程
  const pianoCourse = await prisma.course.create({
    data: {
      name: '钢琴基础课',
      description: '零基础钢琴入门课程，包含乐理和弹奏技巧',
      teacherId: teacher.id,
    },
  });

  const violinCourse = await prisma.course.create({
    data: {
      name: '小提琴进阶课',
      description: '进阶小提琴课程，针对有基础的学员',
      teacherId: teacher.id,
    },
  });

  // 创建学生
  const student1 = await prisma.student.create({
    data: {
      name: '王小明',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student1',
      birthDate: new Date('2016-05-15'),
      parentId: parent.id,
    },
  });

  // 创建课时包
  const package1 = await prisma.lessonPackage.create({
    data: {
      studentId: student1.id,
      courseId: pianoCourse.id,
      regularHours: 48,
      bonusHours: 8,
      usedRegularHours: 12,
      usedBonusHours: 2,
      expireDate: addMonths(new Date(), 10),
    },
  });

  const package2 = await prisma.lessonPackage.create({
    data: {
      studentId: student1.id,
      courseId: violinCourse.id,
      regularHours: 24,
      bonusHours: 4,
      usedRegularHours: 5,
      usedBonusHours: 0,
      expireDate: addMonths(new Date(), 8),
    },
  });

  // 创建上课记录
  const lessonRecords = [
    {
      studentId: student1.id,
      courseId: pianoCourse.id,
      teacherId: teacher.id,
      parentId: parent.id,
      packageId: package1.id,
      status: LessonStatus.COMPLETED,
      lessonDate: subDays(new Date(), 1),
      hoursUsed: 1,
      useBonusHours: false,
      notes: '今天学习了C大调音阶，指法有进步，但需要加强手腕放松。作业：练习C大调和G大调的音阶和琶音。',
    },
    {
      studentId: student1.id,
      courseId: pianoCourse.id,
      teacherId: teacher.id,
      parentId: parent.id,
      packageId: package1.id,
      status: LessonStatus.COMPLETED,
      lessonDate: subDays(new Date(), 8),
      hoursUsed: 1,
      useBonusHours: false,
      notes: '复习了之前的练习曲《拜厄》第28条，节奏稳定了很多。新学了第29条，注意连音弹奏。',
    },
    {
      studentId: student1.id,
      courseId: pianoCourse.id,
      teacherId: teacher.id,
      parentId: parent.id,
      packageId: package1.id,
      status: LessonStatus.LEAVE,
      lessonDate: subDays(new Date(), 15),
      hoursUsed: 0,
      useBonusHours: false,
      notes: '学生生病请假',
    },
    {
      studentId: student1.id,
      courseId: pianoCourse.id,
      teacherId: teacher.id,
      parentId: parent.id,
      packageId: package1.id,
      status: LessonStatus.MAKEUP,
      lessonDate: subDays(new Date(), 12),
      hoursUsed: 1,
      useBonusHours: false,
      notes: '补课，复习了请假前的内容，进度跟上了。',
    },
    {
      studentId: student1.id,
      courseId: violinCourse.id,
      teacherId: teacher.id,
      parentId: parent.id,
      packageId: package2.id,
      status: LessonStatus.COMPLETED,
      lessonDate: subDays(new Date(), 5),
      hoursUsed: 1,
      useBonusHours: false,
      notes: '学习了换把技巧，第一把位到第三把位的转换需要更多练习。音准有所提高。',
    },
    {
      studentId: student1.id,
      courseId: violinCourse.id,
      teacherId: teacher.id,
      parentId: parent.id,
      packageId: package2.id,
      status: LessonStatus.COMPLETED,
      lessonDate: subDays(new Date(), 12),
      hoursUsed: 1,
      useBonusHours: true,
      notes: '使用赠送课时，练习了《开塞》练习曲第13条。',
    },
  ];

  for (const record of lessonRecords) {
    const createdRecord = await prisma.lessonRecord.create({
      data: record,
    });

    // 为最近的两节课添加附件
    if (record.lessonDate > subDays(new Date(), 10)) {
      await prisma.attachment.create({
        data: {
          lessonRecordId: createdRecord.id,
          name: '课堂练习视频.mp4',
          url: 'https://example.com/videos/lesson-sample.mp4',
          type: 'video/mp4',
          size: 1024000,
        },
      });
    }
  }

  console.log('数据播种完成！');
  console.log('老师登录邮箱:', teacher.email);
  console.log('家长登录邮箱:', parent.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
