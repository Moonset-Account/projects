// Type definitions for our application
// Since we're using String for enums in Prisma, we define proper TS types here

export type PetType = 'DOG' | 'CAT' | 'OTHER';

export type RoomType = 'STANDARD' | 'DELUXE' | 'SUITE' | 'LUXURY';

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'RESERVED';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';

export type BowelStatus = 'NORMAL' | 'SOFT' | 'DIARRHEA' | 'CONSTIPATED' | 'NONE';

export type HealthStatus = 'NORMAL' | 'MILD_ISSUE' | 'SERIOUS_ISSUE' | 'EMERGENCY';

export type TransmissionStatus = 'PENDING' | 'SENT' | 'VIEWED' | 'ACKNOWLEDGED';

export type UserRole = 'ADMIN' | 'STAFF' | 'OWNER';

// Helper functions for display
export const petTypeLabels: Record<PetType, string> = {
  DOG: '狗狗',
  CAT: '猫咪',
  OTHER: '其他',
};

export const roomTypeLabels: Record<RoomType, string> = {
  STANDARD: '标准间',
  DELUXE: '豪华间',
  SUITE: '总统套房',
  LUXURY: '家庭套房',
};

export const roomStatusLabels: Record<RoomStatus, string> = {
  AVAILABLE: '可预订',
  OCCUPIED: '已入住',
  MAINTENANCE: '维护中',
  RESERVED: '已预订',
};

export const roomStatusColors: Record<RoomStatus, string> = {
  AVAILABLE: 'bg-secondary-100 text-secondary-700 border-secondary-300',
  OCCUPIED: 'bg-primary-100 text-primary-700 border-primary-300',
  MAINTENANCE: 'bg-neutral-200 text-neutral-700 border-neutral-400',
  RESERVED: 'bg-accent-100 text-accent-700 border-accent-300',
};

export const bookingStatusLabels: Record<BookingStatus, string> = {
  PENDING: '待确认',
  CONFIRMED: '已确认',
  CHECKED_IN: '已入住',
  CHECKED_OUT: '已退房',
  CANCELLED: '已取消',
};

export const bookingStatusColors: Record<BookingStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  CONFIRMED: 'bg-blue-100 text-blue-700 border-blue-300',
  CHECKED_IN: 'bg-secondary-100 text-secondary-700 border-secondary-300',
  CHECKED_OUT: 'bg-neutral-100 text-neutral-600 border-neutral-300',
  CANCELLED: 'bg-red-100 text-red-700 border-red-300',
};

export const bowelStatusLabels: Record<BowelStatus, string> = {
  NORMAL: '正常',
  SOFT: '偏软',
  DIARRHEA: '腹泻',
  CONSTIPATED: '便秘',
  NONE: '无',
};

export const bowelStatusColors: Record<BowelStatus, string> = {
  NORMAL: 'bg-secondary-100 text-secondary-700',
  SOFT: 'bg-yellow-100 text-yellow-700',
  DIARRHEA: 'bg-red-100 text-red-700',
  CONSTIPATED: 'bg-orange-100 text-orange-700',
  NONE: 'bg-neutral-100 text-neutral-500',
};

export const healthStatusLabels: Record<HealthStatus, string> = {
  NORMAL: '正常',
  MILD_ISSUE: '轻微异常',
  SERIOUS_ISSUE: '需关注',
  EMERGENCY: '紧急',
};

export const healthStatusColors: Record<HealthStatus, string> = {
  NORMAL: 'bg-secondary-100 text-secondary-700 border-secondary-300',
  MILD_ISSUE: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  SERIOUS_ISSUE: 'bg-orange-100 text-orange-700 border-orange-300',
  EMERGENCY: 'bg-red-100 text-red-700 border-red-300',
};

export const transmissionStatusLabels: Record<TransmissionStatus, string> = {
  PENDING: '待发送',
  SENT: '已发送',
  VIEWED: '已查看',
  ACKNOWLEDGED: '已确认',
};

export const userRoleLabels: Record<UserRole, string> = {
  ADMIN: '管理员',
  STAFF: '工作人员',
  OWNER: '宠物主人',
};
