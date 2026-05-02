export type { Customer, ServiceRecord, Reminder } from "@prisma/client";

export type ReminderType = "FOLLOW_UP" | "REPURCHASE" | "BIRTHDAY" | "CUSTOM";
export type ReminderStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface CustomerWithDetails extends Customer {
  services: ServiceRecord[];
  reminders: Reminder[];
  _count: {
    services: number;
    reminders: number;
  };
}

export interface ServiceRecordWithCustomer extends ServiceRecord {
  customer: {
    id: string;
    name: string;
    phone: string;
    allergyNote?: string;
  };
}

export interface ReminderWithDetails extends Reminder {
  customer: {
    id: string;
    name: string;
    phone: string;
  };
  serviceRecord?: ServiceRecord;
}

export interface MonthlyTrend {
  month: string;
  totalServices: number;
  repeatCustomers: number;
  totalCustomers: number;
  repurchaseRate: number;
}

export interface SilentCustomer {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  allergyNote?: string;
  totalServices: number;
  lastServiceDate: Date;
  lastServiceName: string;
  daysSinceLastService: number;
}

export interface DashboardStats {
  totalCustomers: number;
  totalServices: number;
  pendingReminders: number;
  revenue: number;
}
