import { UserRole, BookingStatus, PowerStatus, TransactionType } from '@prisma/client';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: UserRole;
  balance: number;
  avatarUrl: string | null;
  createdAt: Date;
}

export interface Section {
  id: string;
  name: string;
  color: string | null;
  description: string | null;
}

export interface Seat {
  id: string;
  name: string;
  seatNumber: number;
  rowNumber: number;
  columnNumber: number;
  sectionId: string;
  pricePerHour: number;
  powerStatus: PowerStatus;
  isActive: boolean;
  hasSocket: boolean;
  notes: string | null;
  section?: Section;
  currentBooking?: Booking | null;
}

export interface Booking {
  id: string;
  userId: string;
  seatId: string;
  status: BookingStatus;
  startTime: Date;
  endTime: Date;
  totalHours: number;
  totalPrice: number;
  paidAmount: number;
  checkInTime: Date | null;
  checkOutTime: Date | null;
  powerCutReason: string | null;
  createdAt: Date;
  user?: User;
  seat?: Seat;
}

export interface Transaction {
  id: string;
  userId: string;
  bookingId: string | null;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string | null;
  createdAt: Date;
  user?: User;
  booking?: Booking;
}

export interface PowerLog {
  id: string;
  seatId: string;
  userId: string | null;
  bookingId: string | null;
  status: PowerStatus;
  reason: string | null;
  createdAt: Date;
  seat?: Seat;
  user?: User;
}

export interface PowerCutRecord {
  id: string;
  bookingId: string;
  reason: string;
  cutAt: Date;
  createdAt: Date;
  booking?: Booking;
}

export interface DailyStats {
  date: string;
  totalRevenue: number;
  totalBookings: number;
  completedBookings: number;
  noShows: number;
  powerCuts: number;
  newUsers: number;
  totalDeposits: number;
}

export interface BookingFilterParams {
  sectionId?: string;
  date?: string;
  startTime?: number;
  endTime?: number;
  status?: BookingStatus;
}

export interface SeatMapFilterParams {
  sectionId?: string;
  date?: string;
  time?: number;
}

export interface CountdownState {
  bookingId: string;
  endTime: Date;
  hours: number;
  minutes: number;
  totalMinutes: number;
  isExpired: boolean;
}
