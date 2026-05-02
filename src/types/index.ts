export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PRODUCTION = 'IN_PRODUCTION',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ProductionPhase {
  BOOKED = 'BOOKED',
  PRE_PRODUCTION = 'PRE_PRODUCTION',
  SHOOT_DAY = 'SHOOT_DAY',
  POST_PRODUCTION = 'POST_PRODUCTION',
  REVIEW = 'REVIEW',
  DELIVERY = 'DELIVERY',
  COMPLETED = 'COMPLETED',
}

export interface Package {
  id: string;
  name: string;
  description?: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Phase {
  id: string;
  name: ProductionPhase;
  orderId: string;
  startedAt?: Date;
  completedAt?: Date;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Deliverable {
  id: string;
  name: string;
  orderId: string;
  url?: string;
  description?: string;
  isDelivered: boolean;
  deliveredAt?: Date;
  clientReviewed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  shootDate: Date;
  shootLocation?: string;
  packageId: string;
  depositAmount: number;
  depositPaid: boolean;
  contractFileUrl?: string;
  contractFileName?: string;
  notes?: string;
  status: OrderStatus;
  currentPhase: ProductionPhase;
  progressPercent: number;
  deliveryUrl?: string;
  clientConfirmed: boolean;
  totalPaid: number;
  paymentDueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  package?: Package;
  phases?: Phase[];
  deliverables?: Deliverable[];
}

export type CalendarView = 'month';

export interface AppError {
  message: string;
  code?: string;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
