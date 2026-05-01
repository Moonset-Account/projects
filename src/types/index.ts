import { UserRole, LessonStatus } from '@prisma/client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  avatarUrl?: string | null;
  createdAt: Date;
}

export interface Student {
  id: string;
  name: string;
  avatarUrl?: string | null;
  birthDate?: Date | null;
  parentId: string;
  createdAt: Date;
}

export interface Course {
  id: string;
  name: string;
  description?: string | null;
  teacherId: string;
  teacher?: User;
}

export interface LessonPackage {
  id: string;
  studentId: string;
  courseId: string;
  regularHours: number;
  bonusHours: number;
  usedRegularHours: number;
  usedBonusHours: number;
  expireDate?: Date | null;
  course?: Course;
  student?: Student;
  remainingRegularHours: number;
  remainingBonusHours: number;
  totalRemainingHours: number;
}

export interface Attachment {
  id: string;
  lessonRecordId: string;
  name: string;
  url: string;
  type: string;
  size: number;
  createdAt: Date;
}

export interface LessonRecord {
  id: string;
  studentId: string;
  courseId: string;
  teacherId: string;
  parentId: string;
  packageId?: string | null;
  status: LessonStatus;
  lessonDate: Date;
  hoursUsed: number;
  useBonusHours: boolean;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  student?: Student;
  course?: Course;
  teacher?: User;
  parent?: User;
  package?: LessonPackage;
  attachments?: Attachment[];
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isTeacher: boolean;
  isParent: boolean;
  switchRole: (role: UserRole) => void;
}

export interface StudentWithPackages extends Student {
  packages: (LessonPackage & {
    course: Course;
  })[];
}

export interface LessonRecordWithDetails extends LessonRecord {
  student: Student;
  course: Course;
  teacher: User;
  attachments: Attachment[];
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}
