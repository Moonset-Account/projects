import { AttendanceStatus, LeaveStatus, MealType, Role } from '@prisma/client';
import { format, isSameDay, startOfDay, addDays, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const formatDate = (date: Date, pattern: string = 'yyyy-MM-dd') => {
  return format(date, pattern, { locale: zhCN });
};

export const formatDateTime = (date: Date) => {
  return format(date, 'yyyy-MM-dd HH:mm', { locale: zhCN });
};

export const getDayName = (dayOfWeek: number) => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  return days[dayOfWeek] || '';
};

export const getMealTypeName = (type: MealType) => {
  const names: Record<MealType, string> = {
    [MealType.BREAKFAST]: '早餐',
    [MealType.LUNCH]: '午餐',
    [MealType.DINNER]: '晚餐',
    [MealType.SNACK]: '点心',
  };
  return names[type];
};

export const getMealTypeIcon = (type: MealType) => {
  const icons: Record<MealType, string> = {
    [MealType.BREAKFAST]: '🌅',
    [MealType.LUNCH]: '☀️',
    [MealType.DINNER]: '🌙',
    [MealType.SNACK]: '🍪',
  };
  return icons[type];
};

export const getAttendanceStatusText = (status: AttendanceStatus) => {
  const texts: Record<AttendanceStatus, string> = {
    [AttendanceStatus.PRESENT]: '出勤',
    [AttendanceStatus.ABSENT]: '缺勤',
    [AttendanceStatus.LEAVE]: '请假',
    [AttendanceStatus.LATE]: '迟到',
  };
  return texts[status];
};

export const getAttendanceStatusColor = (status: AttendanceStatus) => {
  const colors: Record<AttendanceStatus, string> = {
    [AttendanceStatus.PRESENT]: 'bg-green-100 text-green-800',
    [AttendanceStatus.ABSENT]: 'bg-red-100 text-red-800',
    [AttendanceStatus.LEAVE]: 'bg-yellow-100 text-yellow-800',
    [AttendanceStatus.LATE]: 'bg-orange-100 text-orange-800',
  };
  return colors[status];
};

export const getLeaveStatusText = (status: LeaveStatus) => {
  const texts: Record<LeaveStatus, string> = {
    [LeaveStatus.PENDING]: '待审批',
    [LeaveStatus.APPROVED]: '已通过',
    [LeaveStatus.REJECTED]: '已拒绝',
  };
  return texts[status];
};

export const getLeaveStatusColor = (status: LeaveStatus) => {
  const colors: Record<LeaveStatus, string> = {
    [LeaveStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [LeaveStatus.APPROVED]: 'bg-green-100 text-green-800',
    [LeaveStatus.REJECTED]: 'bg-red-100 text-red-800',
  };
  return colors[status];
};

export const getRoleName = (role: Role) => {
  const names: Record<Role, string> = {
    [Role.TEACHER]: '教师',
    [Role.PARENT]: '家长',
  };
  return names[role];
};

export const calculateAttendanceRate = (total: number, present: number) => {
  if (total === 0) return 0;
  return Math.round((present / total) * 100);
};

export const getWeekDates = (date: Date) => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return Array.from({ length: 5 }, (_, i) => addDays(start, i));
};

export const isDateInRange = (date: Date, start: Date, end: Date) => {
  return isWithinInterval(startOfDay(date), {
    start: startOfDay(start),
    end: startOfDay(end),
  });
};

export const serializeArray = (arr: string[]): string => {
  return JSON.stringify(arr);
};

export const deserializeArray = (str: string): string[] => {
  if (!str) return [];
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return str.split(',').map(s => s.trim()).filter(Boolean);
  }
};

export const Role = {
  TEACHER: 'TEACHER',
  PARENT: 'PARENT',
} as const;

export type Role = typeof Role[keyof typeof Role];

export const AttendanceStatus = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  LEAVE: 'LEAVE',
  LATE: 'LATE',
} as const;

export type AttendanceStatus = typeof AttendanceStatus[keyof typeof AttendanceStatus];

export const LeaveStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

export type LeaveStatus = typeof LeaveStatus[keyof typeof LeaveStatus];

export const MealType = {
  BREAKFAST: 'BREAKFAST',
  LUNCH: 'LUNCH',
  DINNER: 'DINNER',
  SNACK: 'SNACK',
} as const;

export type MealType = typeof MealType[keyof typeof MealType];
