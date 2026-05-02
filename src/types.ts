export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface Project {
  id: string;
  name: string;
  color: string;
  hourlyRate: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  project?: Project;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  paymentTerms: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  projectId?: string;
  issueDate: Date;
  dueDate: Date;
  amount: number;
  status: InvoiceStatus;
  notes?: string;
  paymentDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  client?: Client;
  project?: Project;
}

export interface DailyStats {
  date: string;
  totalMinutes: number;
  entries: number;
}

export interface WeeklyStats {
  week: string;
  totalMinutes: number;
  totalEarnings: number;
  projects: Record<string, number>;
}

export interface MonthlyStats {
  month: string;
  totalMinutes: number;
  totalEarnings: number;
  invoicesTotal: number;
  invoicesPaid: number;
  invoicesOverdue: number;
}
