import { NannyStatus, MedicalStatus, InterviewStatus, DocumentType, DocumentStatus } from '@prisma/client';

export interface OcrResult {
  id: string;
  nannyId: string;
  extractedName?: string;
  extractedPhone?: string;
  extractedIdCard?: string;
  extractedAge?: number;
  extractedExperience?: number;
  extractedSkills: string[];
  verifiedName?: boolean;
  verifiedPhone?: boolean;
  verifiedIdCard?: boolean;
  verifiedAge?: boolean;
  verifiedExperience?: boolean;
  verifiedSkills?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicalDocument {
  id: string;
  medicalExamId: string;
  type: DocumentType;
  name: string;
  url: string;
  status: DocumentStatus;
  uploadedAt: Date;
}

export interface MedicalScore {
  id: string;
  medicalExamId: string;
  category: string;
  score: number;
  maxScore: number;
  note?: string;
  createdAt: Date;
}

export interface MedicalExam {
  id: string;
  nannyId: string;
  examDate?: Date;
  hospital?: string;
  bloodType?: string;
  height?: number;
  weight?: number;
  documents: MedicalDocument[];
  scores: MedicalScore[];
  overallStatus: MedicalStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Evaluation {
  id: string;
  nannyId: string;
  customerName: string;
  customerPhone?: string;
  servicePeriod?: string;
  rating: number;
  comment?: string;
  tags: string[];
  createdAt: Date;
}

export interface Feedback {
  id: string;
  interviewId: string;
  overallRating: number;
  strengths: string[];
  weaknesses: string[];
  comments?: string;
  skillsScore: number;
  communicationScore: number;
  attitudeScore: number;
  experienceScore: number;
  recommended: boolean;
  createdAt: Date;
}

export interface Interview {
  id: string;
  nannyId: string;
  nanny?: Nanny;
  title: string;
  customerName?: string;
  customerPhone?: string;
  scheduledAt?: Date;
  actualAt?: Date;
  location?: string;
  status: InterviewStatus;
  feedback?: Feedback;
  createdAt: Date;
  updatedAt: Date;
}

export interface Nanny {
  id: string;
  name: string;
  phone: string;
  idCard: string;
  age: number;
  gender: string;
  avatar?: string;
  address?: string;
  experience: number;
  education?: string;
  certificate?: string;
  skills: string[];
  riskTags: string[];
  ocrResult?: OcrResult;
  ocrResultId?: string;
  medicalExam?: MedicalExam;
  evaluations: Evaluation[];
  interviews: Interview[];
  status: NannyStatus;
  createdAt: Date;
  updatedAt: Date;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const mockNannies: Nanny[] = [
  {
    id: generateId(),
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
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-20'),
    ocrResult: {
      id: generateId(),
      nannyId: '',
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
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-12'),
    },
    medicalExam: {
      id: generateId(),
      nannyId: '',
      examDate: new Date('2024-01-15'),
      hospital: '北京协和医院',
      bloodType: 'A型',
      height: 162.5,
      weight: 58.0,
      overallStatus: MedicalStatus.APPROVED,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-18'),
      documents: [
        {
          id: generateId(),
          medicalExamId: '',
          type: DocumentType.HEALTH_CERT,
          name: '健康证原件.pdf',
          url: 'https://picsum.photos/400/300',
          status: DocumentStatus.APPROVED,
          uploadedAt: new Date('2024-01-15'),
        },
        {
          id: generateId(),
          medicalExamId: '',
          type: DocumentType.BLOOD_TEST,
          name: '血液检测报告.pdf',
          url: 'https://picsum.photos/400/300?random=1',
          status: DocumentStatus.APPROVED,
          uploadedAt: new Date('2024-01-15'),
        },
      ],
      scores: [
        { id: generateId(), medicalExamId: '', category: '一般健康状况', score: 9, maxScore: 10, createdAt: new Date('2024-01-18') },
        { id: generateId(), medicalExamId: '', category: '传染病筛查', score: 10, maxScore: 10, createdAt: new Date('2024-01-18') },
        { id: generateId(), medicalExamId: '', category: '身体机能', score: 8, maxScore: 10, createdAt: new Date('2024-01-18') },
        { id: generateId(), medicalExamId: '', category: '精神状态', score: 9, maxScore: 10, createdAt: new Date('2024-01-18') },
      ],
    },
    evaluations: [
      {
        id: generateId(),
        nannyId: '',
        customerName: '刘女士',
        customerPhone: '13900139001',
        servicePeriod: '2024年1月-2024年2月',
        rating: 5,
        comment: '张阿姨非常专业，对宝宝照顾得无微不至，月子餐做得也很好吃。强烈推荐！',
        tags: ['专业', '细心', '有耐心', '厨艺好'],
        createdAt: new Date('2024-02-28'),
      },
      {
        id: generateId(),
        nannyId: '',
        customerName: '王先生',
        customerPhone: '13900139002',
        servicePeriod: '2023年10月-2023年11月',
        rating: 4,
        comment: '整体服务不错，就是有时候沟通效率可以再提高一些。',
        tags: ['专业', '细心'],
        createdAt: new Date('2023-11-30'),
      },
    ],
    interviews: [],
  },
  {
    id: generateId(),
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
    createdAt: new Date('2023-06-15'),
    updatedAt: new Date('2024-01-25'),
    ocrResult: undefined,
    medicalExam: undefined,
    evaluations: [],
    interviews: [],
  },
  {
    id: generateId(),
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
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-05'),
    ocrResult: {
      id: generateId(),
      nannyId: '',
      extractedName: '王秀珍',
      extractedPhone: '13800138003',
      extractedIdCard: '110103198808209012',
      extractedAge: 38,
      extractedExperience: 5,
      extractedSkills: ['新生儿护理', '产妇护理'],
      verifiedName: true,
      verifiedPhone: undefined,
      verifiedIdCard: undefined,
      verifiedAge: true,
      verifiedExperience: true,
      verifiedSkills: undefined,
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-03'),
    },
    medicalExam: undefined,
    evaluations: [],
    interviews: [],
  },
];

export const mockInterviews: Interview[] = [
  {
    id: generateId(),
    nannyId: mockNannies[0].id,
    nanny: mockNannies[0],
    title: '初面 - 李女士家庭',
    customerName: '李女士',
    customerPhone: '13900139003',
    scheduledAt: new Date('2026-05-05T14:00:00'),
    location: '公司会议室A',
    status: InterviewStatus.SCHEDULED,
    createdAt: new Date('2026-04-28'),
    updatedAt: new Date('2026-04-28'),
  },
  {
    id: generateId(),
    nannyId: mockNannies[0].id,
    nanny: mockNannies[0],
    title: '复面 - 张先生家庭',
    customerName: '张先生',
    customerPhone: '13900139004',
    scheduledAt: new Date('2026-05-08T10:00:00'),
    actualAt: new Date('2026-05-08T10:15:00'),
    location: '线上视频会议',
    status: InterviewStatus.COMPLETED,
    createdAt: new Date('2026-05-01'),
    updatedAt: new Date('2026-05-08'),
    feedback: {
      id: generateId(),
      interviewId: '',
      overallRating: 4,
      strengths: ['经验丰富', '沟通能力强', '专业知识扎实'],
      weaknesses: ['薪资要求略高'],
      comments: '李阿姨整体表现不错，有12年的经验，对新生儿护理非常专业。客户表示满意，但希望薪资可以再协商。',
      skillsScore: 5,
      communicationScore: 4,
      attitudeScore: 4,
      experienceScore: 5,
      recommended: true,
      createdAt: new Date('2026-05-08T11:30:00'),
    },
  },
  {
    id: generateId(),
    nannyId: mockNannies[1].id,
    nanny: mockNannies[1],
    title: '初面 - 赵女士家庭',
    customerName: '赵女士',
    customerPhone: '13900139005',
    scheduledAt: new Date('2026-05-06T15:00:00'),
    location: '公司会议室B',
    status: InterviewStatus.CONFIRMED,
    createdAt: new Date('2026-04-30'),
    updatedAt: new Date('2026-05-02'),
  },
  {
    id: generateId(),
    nannyId: mockNannies[2].id,
    nanny: mockNannies[2],
    title: '初面 - 孙女士家庭',
    customerName: '孙女士',
    customerPhone: '13900139006',
    scheduledAt: new Date('2026-05-10T09:00:00'),
    location: '公司会议室A',
    status: InterviewStatus.SCHEDULED,
    createdAt: new Date('2026-05-01'),
    updatedAt: new Date('2026-05-01'),
  },
];

export const skillSuggestions = [
  '新生儿护理',
  '产妇护理',
  '催乳',
  '月子餐制作',
  '早教启蒙',
  '营养配餐',
  '小儿推拿',
  '产后康复',
  '心理疏导',
  '婴儿游泳',
  '抚触按摩',
  '母乳喂养指导',
  '常见疾病护理',
  '辅食添加',
  '睡眠训练',
];

export const riskTagSuggestions = [
  '犯罪记录',
  '不良信用',
  '客户投诉记录',
  '虚假简历',
  '经验不足',
  '技能不全',
  '证书过期',
  '体检不合格',
  '背景调查异常',
];

export const educationOptions = [
  { value: '小学', label: '小学' },
  { value: '初中', label: '初中' },
  { value: '高中', label: '高中' },
  { value: '中专', label: '中专' },
  { value: '大专', label: '大专' },
  { value: '本科', label: '本科' },
  { value: '硕士及以上', label: '硕士及以上' },
];

export const statusOptions = [
  { value: NannyStatus.PENDING, label: '待处理' },
  { value: NannyStatus.VERIFYING, label: '核实中' },
  { value: NannyStatus.VERIFIED, label: '已核实' },
  { value: NannyStatus.REJECTED, label: '已拒绝' },
  { value: NannyStatus.AVAILABLE, label: '可预约' },
  { value: NannyStatus.BUSY, label: '已预约' },
];

export const interviewStatusOptions = [
  { value: InterviewStatus.SCHEDULED, label: '已预约' },
  { value: InterviewStatus.CONFIRMED, label: '已确认' },
  { value: InterviewStatus.IN_PROGRESS, label: '进行中' },
  { value: InterviewStatus.COMPLETED, label: '已完成' },
  { value: InterviewStatus.CANCELLED, label: '已取消' },
  { value: InterviewStatus.NO_SHOW, label: '未出席' },
];
