import prisma from '../src/lib/prisma';
import { NannyStatus, MedicalStatus, InterviewStatus, DocumentType, DocumentStatus } from '@prisma/client';

async function main() {
  // 清空现有数据
  await prisma.feedback.deleteMany({});
  await prisma.interview.deleteMany({});
  await prisma.evaluation.deleteMany({});
  await prisma.medicalScore.deleteMany({});
  await prisma.medicalDocument.deleteMany({});
  await prisma.medicalExam.deleteMany({});
  await prisma.ocrResult.deleteMany({});
  await prisma.nanny.deleteMany({});

  // 创建月嫂数据
  const nannies = await Promise.all([
    prisma.nanny.create({
      data: {
        name: '张桂英',
        phone: '13800138001',
        idCard: '110101198001011234',
        age: 45,
        gender: '女',
        avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=1',
        address: '北京市朝阳区三里屯街道',
        experience: 8,
        education: '高中',
        certificate: '高级月嫂证,催乳师证',
        skills: ['新生儿护理', '产妇护理', '催乳', '月子餐制作', '早教启蒙'],
        riskTags: [],
        status: NannyStatus.AVAILABLE,
      },
    }),
    prisma.nanny.create({
      data: {
        name: '李秀兰',
        phone: '13800138002',
        idCard: '110102197505155678',
        age: 51,
        gender: '女',
        avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=2',
        address: '北京市海淀区中关村街道',
        experience: 12,
        education: '大专',
        certificate: '高级月嫂证,营养师证,小儿推拿证',
        skills: ['新生儿护理', '产妇护理', '营养配餐', '小儿推拿', '产后康复', '心理疏导'],
        riskTags: [],
        status: NannyStatus.BUSY,
      },
    }),
    prisma.nanny.create({
      data: {
        name: '王秀珍',
        phone: '13800138003',
        idCard: '110103198808209012',
        age: 38,
        gender: '女',
        avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=3',
        address: '北京市西城区金融街街道',
        experience: 5,
        education: '中专',
        certificate: '中级月嫂证',
        skills: ['新生儿护理', '产妇护理', '月子餐制作'],
        riskTags: ['客户投诉记录'],
        status: NannyStatus.PENDING,
      },
    }),
  ]);

  // 为第一个月嫂创建 OCR 结果
  await prisma.ocrResult.create({
    data: {
      nannyId: nannies[0].id,
      extractedName: '张桂英',
      extractedPhone: '13800138001',
      extractedIdCard: '110101198001011234',
      extractedAge: 45,
      extractedExperience: 8,
      extractedSkills: ['新生儿护理', '产妇护理', '催乳'],
      verifiedName: true,
      verifiedPhone: true,
      verifiedIdCard: true,
      verifiedAge: true,
      verifiedExperience: true,
      verifiedSkills: true,
    },
  });

  // 为第一个月嫂创建体检记录
  const medicalExam = await prisma.medicalExam.create({
    data: {
      nannyId: nannies[0].id,
      examDate: new Date('2024-01-15'),
      hospital: '北京协和医院',
      bloodType: 'A型',
      height: 162.5,
      weight: 58.0,
      overallStatus: MedicalStatus.APPROVED,
    },
  });

  // 创建体检文档
  await prisma.medicalDocument.createMany({
    data: [
      {
        medicalExamId: medicalExam.id,
        type: DocumentType.HEALTH_CERT,
        name: '健康证原件.pdf',
        url: 'https://example.com/health-cert.pdf',
        status: DocumentStatus.APPROVED,
      },
      {
        medicalExamId: medicalExam.id,
        type: DocumentType.BLOOD_TEST,
        name: '血液检测报告.pdf',
        url: 'https://example.com/blood-test.pdf',
        status: DocumentStatus.APPROVED,
      },
    ],
  });

  // 创建体检评分
  await prisma.medicalScore.createMany({
    data: [
      { medicalExamId: medicalExam.id, category: '一般健康状况', score: 9, maxScore: 10 },
      { medicalExamId: medicalExam.id, category: '传染病筛查', score: 10, maxScore: 10 },
      { medicalExamId: medicalExam.id, category: '身体机能', score: 8, maxScore: 10 },
      { medicalExamId: medicalExam.id, category: '精神状态', score: 9, maxScore: 10 },
    ],
  });

  // 为第一个月嫂创建客户评价
  await prisma.evaluation.createMany({
    data: [
      {
        nannyId: nannies[0].id,
        customerName: '刘女士',
        customerPhone: '13900139001',
        servicePeriod: '2024年1月-2024年2月',
        rating: 5,
        comment: '张阿姨非常专业，对宝宝照顾得无微不至，月子餐做得也很好吃。强烈推荐！',
        tags: ['专业', '细心', '有耐心', '厨艺好'],
      },
      {
        nannyId: nannies[0].id,
        customerName: '王先生',
        customerPhone: '13900139002',
        servicePeriod: '2023年10月-2023年11月',
        rating: 4,
        comment: '整体服务不错，就是有时候沟通效率可以再提高一些。',
        tags: ['专业', '细心'],
      },
    ],
  });

  // 创建面试记录
  const interviews = await Promise.all([
    prisma.interview.create({
      data: {
        nannyId: nannies[0].id,
        title: '初面 - 李女士家庭',
        customerName: '李女士',
        customerPhone: '13900139003',
        scheduledAt: new Date('2026-05-05T14:00:00'),
        location: '公司会议室A',
        status: InterviewStatus.SCHEDULED,
      },
    }),
    prisma.interview.create({
      data: {
        nannyId: nannies[0].id,
        title: '复面 - 张先生家庭',
        customerName: '张先生',
        customerPhone: '13900139004',
        scheduledAt: new Date('2026-05-08T10:00:00'),
        actualAt: new Date('2026-05-08T10:15:00'),
        location: '线上视频会议',
        status: InterviewStatus.COMPLETED,
      },
    }),
    prisma.interview.create({
      data: {
        nannyId: nannies[1].id,
        title: '初面 - 赵女士家庭',
        customerName: '赵女士',
        customerPhone: '13900139005',
        scheduledAt: new Date('2026-05-06T15:00:00'),
        location: '公司会议室B',
        status: InterviewStatus.CONFIRMED,
      },
    }),
  ]);

  // 为已完成的面试创建反馈
  await prisma.feedback.create({
    data: {
      interviewId: interviews[1].id,
      overallRating: 4,
      strengths: ['经验丰富', '沟通能力强', '专业知识扎实'],
      weaknesses: ['薪资要求略高'],
      comments: '李阿姨整体表现不错，有12年的经验，对新生儿护理非常专业。客户表示满意，但希望薪资可以再协商。',
      skillsScore: 5,
      communicationScore: 4,
      attitudeScore: 4,
      experienceScore: 5,
      recommended: true,
    },
  });

  console.log('种子数据创建成功！');
  console.log(`创建了 ${nannies.length} 个月嫂档案`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
