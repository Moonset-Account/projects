export type CaseStatus = 'PENDING' | 'VALIDATED' | 'PRINTING' | 'PRINTED' | 'SHIPPED' | 'DELIVERED' | 'ERROR';

export type PrintJobStatus = 'PENDING' | 'PRINTING' | 'COMPLETED' | 'FAILED' | 'RETRYING';

export type PrinterStatus = 'ONLINE' | 'OFFLINE' | 'BUSY' | 'ERROR';

export interface LawCase {
  id: string;
  caseNumber: string;
  debtorName: string;
  debtorIdCard?: string;
  debtorPhone?: string;
  debtorAddress?: string;
  loanAmount: number;
  overdueAmount: number;
  overdueDays: number;
  interestRate?: number;
  loanDate?: string;
  lastRepaymentDate?: string;
  caseStatus: CaseStatus;
  validationErrors?: ValidationError[];
  importBatchId?: string;
  printJobId?: string;
  logisticsId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: string;
}

export interface ImportBatch {
  id: string;
  fileName: string;
  totalCount: number;
  validCount: number;
  invalidCount: number;
  status: string;
  fieldMapping?: Record<string, string>;
  errors?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Printer {
  id: string;
  name: string;
  model?: string;
  ipAddress?: string;
  status: PrinterStatus;
  paperCapacity?: number;
  paperRemaining?: number;
  lastPrintTime?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrintJob {
  id: string;
  batchName?: string;
  totalPages: number;
  printedPages: number;
  status: PrintJobStatus;
  printerId?: string;
  errorMessage?: string;
  retryCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PrintLog {
  id: string;
  printJobId: string;
  caseId?: string;
  status: string;
  message?: string;
  createdAt: string;
}

export interface Logistics {
  id: string;
  trackingNumber: string;
  courier: string;
  status: string;
  shippedAt?: string;
  deliveredAt?: string;
  currentLocation?: string;
  statusHistory?: LogisticsStatus[];
  createdAt: string;
  updatedAt: string;
}

export interface LogisticsStatus {
  status: string;
  timestamp: string;
  location?: string;
  description?: string;
}

export interface FieldMapping {
  sourceField: string;
  targetField: string;
  isRequired: boolean;
}

export interface ImportPreviewRow {
  rowNumber: number;
  data: Record<string, string>;
  errors?: ValidationError[];
  isValid: boolean;
}

export interface StatCardProps {
  title: string;
  value: number | string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  loading?: boolean;
}
