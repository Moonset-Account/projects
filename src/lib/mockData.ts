import { UserRole, LessonStatus } from '@prisma/client';
import { addMonths, subDays, format } from 'date-fns';
import { Student, Course, LessonPackage, LessonRecord, Attachment, User } from '@/types';

export const mockTeacher: User = {
  id: 'mock-teacher-id',
  name: '李老师',
  email: 'teacher@music.com',
  role: UserRole.TEACHER,
  phone: '13800138000',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher',
  createdAt: new Date(),
};

export const mockParent: User = {
  id: 'mock-parent-id',
  name: '王妈妈',
  email: 'parent@music.com',
  role: UserRole.PARENT,
  phone: '13900139000',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent',
  createdAt: new Date(),
};

export const mockCourses: Course[] = [
  {
    id: 'course-1',
    name: '钢琴基础课',
    description: '零基础钢琴入门课程，包含乐理和弹奏技巧',
    teacherId: 'mock-teacher-id',
    teacher: mockTeacher,
  },
  {
    id: 'course-2',
    name: '小提琴进阶课',
    description: '进阶小提琴课程，针对有基础的学员',
    teacherId: 'mock-teacher-id',
    teacher: mockTeacher,
  },
  {
    id: 'course-3',
    name: '吉他弹唱课',
    description: '流行吉他弹唱，包含基础和弦和节奏',
    teacherId: 'mock-teacher-id',
    teacher: mockTeacher,
  },
];

export const mockStudents: Student[] = [
  {
    id: 'student-1',
    name: '王小明',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student1',
    birthDate: new Date('2016-05-15'),
    parentId: 'mock-parent-id',
    createdAt: new Date(),
  },
  {
    id: 'student-2',
    name: '李小华',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student2',
    birthDate: new Date('2015-08-20'),
    parentId: 'mock-parent-id',
    createdAt: new Date(),
  },
  {
    id: 'student-3',
    name: '张小美',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student3',
    birthDate: new Date('2017-03-10'),
    parentId: 'mock-parent-id',
    createdAt: new Date(),
  },
];

export const mockPackages: LessonPackage[] = [
  {
    id: 'pkg-1',
    studentId: 'student-1',
    courseId: 'course-1',
    regularHours: 48,
    bonusHours: 8,
    usedRegularHours: 12,
    usedBonusHours: 2,
    expireDate: addMonths(new Date(), 10),
    course: mockCourses[0],
    student: mockStudents[0],
    remainingRegularHours: 36,
    remainingBonusHours: 6,
    totalRemainingHours: 42,
  },
  {
    id: 'pkg-2',
    studentId: 'student-1',
    courseId: 'course-2',
    regularHours: 24,
    bonusHours: 4,
    usedRegularHours: 5,
    usedBonusHours: 0,
    expireDate: addMonths(new Date(), 8),
    course: mockCourses[1],
    student: mockStudents[0],
    remainingRegularHours: 19,
    remainingBonusHours: 4,
    totalRemainingHours: 23,
  },
  {
    id: 'pkg-3',
    studentId: 'student-2',
    courseId: 'course-1',
    regularHours: 48,
    bonusHours: 8,
    usedRegularHours: 35,
    usedBonusHours: 5,
    expireDate: addMonths(new Date(), 1),
    course: mockCourses[0],
    student: mockStudents[1],
    remainingRegularHours: 13,
    remainingBonusHours: 3,
    totalRemainingHours: 16,
  },
  {
    id: 'pkg-4',
    studentId: 'student-3',
    courseId: 'course-3',
    regularHours: 24,
    bonusHours: 0,
    usedRegularHours: 24,
    usedBonusHours: 0,
    expireDate: addMonths(new Date(), -1),
    course: mockCourses[2],
    student: mockStudents[2],
    remainingRegularHours: 0,
    remainingBonusHours: 0,
    totalRemainingHours: 0,
  },
];

export const mockAttachments: Attachment[] = [
  {
    id: 'att-1',
    lessonRecordId: 'lesson-1',
    name: '课堂练习视频.mp4',
    url: 'https://example.com/videos/lesson-sample.mp4',
    type: 'video/mp4',
    size: 1024000,
    createdAt: subDays(new Date(), 1),
  },
  {
    id: 'att-2',
    lessonRecordId: 'lesson-5',
    name: '换把练习演示.mp4',
    url: 'https://example.com/videos/lesson-sample2.mp4',
    type: 'video/mp4',
    size: 2048000,
    createdAt: subDays(new Date(), 5),
  },
];

export const mockLessonRecords: LessonRecord[] = [
  {
    id: 'lesson-1',
    studentId: 'student-1',
    courseId: 'course-1',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-1',
    status: LessonStatus.COMPLETED,
    lessonDate: subDays(new Date(), 1),
    hoursUsed: 1,
    useBonusHours: false,
    notes: '今天学习了C大调音阶，指法有进步，但需要加强手腕放松。作业：练习C大调和G大调的音阶和琶音。',
    createdAt: subDays(new Date(), 1),
    updatedAt: subDays(new Date(), 1),
    student: mockStudents[0],
    course: mockCourses[0],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[0],
    attachments: [mockAttachments[0]],
  },
  {
    id: 'lesson-2',
    studentId: 'student-1',
    courseId: 'course-1',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-1',
    status: LessonStatus.COMPLETED,
    lessonDate: subDays(new Date(), 8),
    hoursUsed: 1,
    useBonusHours: false,
    notes: '复习了之前的练习曲《拜厄》第28条，节奏稳定了很多。新学了第29条，注意连音弹奏。',
    createdAt: subDays(new Date(), 8),
    updatedAt: subDays(new Date(), 8),
    student: mockStudents[0],
    course: mockCourses[0],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[0],
    attachments: [],
  },
  {
    id: 'lesson-3',
    studentId: 'student-1',
    courseId: 'course-1',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-1',
    status: LessonStatus.LEAVE,
    lessonDate: subDays(new Date(), 15),
    hoursUsed: 0,
    useBonusHours: false,
    notes: '学生生病请假',
    createdAt: subDays(new Date(), 15),
    updatedAt: subDays(new Date(), 15),
    student: mockStudents[0],
    course: mockCourses[0],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[0],
    attachments: [],
  },
  {
    id: 'lesson-4',
    studentId: 'student-1',
    courseId: 'course-1',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-1',
    status: LessonStatus.MAKEUP,
    lessonDate: subDays(new Date(), 12),
    hoursUsed: 1,
    useBonusHours: false,
    notes: '补课，复习了请假前的内容，进度跟上了。',
    createdAt: subDays(new Date(), 12),
    updatedAt: subDays(new Date(), 12),
    student: mockStudents[0],
    course: mockCourses[0],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[0],
    attachments: [],
  },
  {
    id: 'lesson-5',
    studentId: 'student-1',
    courseId: 'course-2',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-2',
    status: LessonStatus.COMPLETED,
    lessonDate: subDays(new Date(), 5),
    hoursUsed: 1,
    useBonusHours: false,
    notes: '学习了换把技巧，第一把位到第三把位的转换需要更多练习。音准有所提高。',
    createdAt: subDays(new Date(), 5),
    updatedAt: subDays(new Date(), 5),
    student: mockStudents[0],
    course: mockCourses[1],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[1],
    attachments: [mockAttachments[1]],
  },
  {
    id: 'lesson-6',
    studentId: 'student-1',
    courseId: 'course-2',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-2',
    status: LessonStatus.COMPLETED,
    lessonDate: subDays(new Date(), 12),
    hoursUsed: 1,
    useBonusHours: true,
    notes: '使用赠送课时，练习了《开塞》练习曲第13条。',
    createdAt: subDays(new Date(), 12),
    updatedAt: subDays(new Date(), 12),
    student: mockStudents[0],
    course: mockCourses[1],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[1],
    attachments: [],
  },
  {
    id: 'lesson-7',
    studentId: 'student-2',
    courseId: 'course-1',
    teacherId: 'mock-teacher-id',
    parentId: 'mock-parent-id',
    packageId: 'pkg-3',
    status: LessonStatus.COMPLETED,
    lessonDate: subDays(new Date(), 3),
    hoursUsed: 1,
    useBonusHours: false,
    notes: '练习了《车尔尼599》第45条，需要注意左手的低音部分。',
    createdAt: subDays(new Date(), 3),
    updatedAt: subDays(new Date(), 3),
    student: mockStudents[1],
    course: mockCourses[0],
    teacher: mockTeacher,
    parent: mockParent,
    package: mockPackages[2],
    attachments: [],
  },
];

export function getStudentById(studentId: string) {
  return mockStudents.find(s => s.id === studentId);
}

export function getPackageById(packageId: string) {
  return mockPackages.find(p => p.id === packageId);
}

export function getCourseById(courseId: string) {
  return mockCourses.find(c => c.id === courseId);
}

export function getStudentPackages(studentId: string) {
  return mockPackages.filter(p => p.studentId === studentId);
}

export function getStudentLessons(studentId: string) {
  return mockLessonRecords
    .filter(l => l.studentId === studentId)
    .sort((a, b) => new Date(b.lessonDate).getTime() - new Date(a.lessonDate).getTime());
}

export function getTeacherLessons(teacherId: string) {
  return mockLessonRecords
    .filter(l => l.teacherId === teacherId)
    .sort((a, b) => new Date(b.lessonDate).getTime() - new Date(a.lessonDate).getTime());
}

export function getExpiringPackages() {
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  return mockPackages.filter(p => {
    if (!p.expireDate) return false;
    const expireDate = new Date(p.expireDate);
    return expireDate <= thirtyDaysLater && expireDate > now;
  });
}
