export const ShelfStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  MAINTENANCE: 'MAINTENANCE',
} as const;

export type ShelfStatusType = (typeof ShelfStatus)[keyof typeof ShelfStatus];

export const OrderStatus = {
  PENDING: 'PENDING',
  PICKING: 'PICKING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatusType = (typeof OrderStatus)[keyof typeof OrderStatus];

export const Priority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export type PriorityType = (typeof Priority)[keyof typeof Priority];

export const ItemStatus = {
  PENDING: 'PENDING',
  PICKING: 'PICKING',
  COMPLETED: 'COMPLETED',
  SHORTAGE: 'SHORTAGE',
} as const;

export type ItemStatusType = (typeof ItemStatus)[keyof typeof ItemStatus];

export const TaskStatus = {
  PENDING: 'PENDING',
  PICKING: 'PICKING',
  COMPLETED: 'COMPLETED',
  SKIPPED: 'SKIPPED',
} as const;

export type TaskStatusType = (typeof TaskStatus)[keyof typeof TaskStatus];

export const CheckStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  DISCREPANCY: 'DISCREPANCY',
} as const;

export type CheckStatusType = (typeof CheckStatus)[keyof typeof CheckStatus];

export const AbnormalType = {
  SHORTAGE: 'SHORTAGE',
  MISPLACED: 'MISPLACED',
  DAMAGED: 'DAMAGED',
  EXPIRED: 'EXPIRED',
  OTHER: 'OTHER',
} as const;

export type AbnormalTypeType = (typeof AbnormalType)[keyof typeof AbnormalType];

export const TagStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
} as const;

export type TagStatusType = (typeof TagStatus)[keyof typeof TagStatus];
