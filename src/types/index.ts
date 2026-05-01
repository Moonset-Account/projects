import { VehicleStatus, DocumentType } from '@prisma/client';

export interface Vehicle {
  id: string;
  vin: string;
  licensePlate: string | null;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  color: string | null;
  intakePrice: number;
  estimatedMarketPrice: number | null;
  status: VehicleStatus;
  intakeDate: Date;
  saleDate: Date | null;
  salePrice: number | null;
  salesPerson: string | null;
  defects: Defect[];
  preparationItems: PreparationItem[];
  images: VehicleImage[];
  documents: Document[];
  expenses: Expense[];
}

export interface Defect {
  id: string;
  vehicleId: string;
  category: string;
  description: string;
  severity: string;
  estimatedCost: number;
  isFixed: boolean;
}

export interface PreparationItem {
  id: string;
  vehicleId: string;
  category: string;
  name: string;
  description: string | null;
  estimatedCost: number;
  actualCost: number | null;
  isCompleted: boolean;
  completedAt: Date | null;
}

export interface VehicleImage {
  id: string;
  vehicleId: string;
  url: string;
  category: string;
  description: string | null;
}

export interface Document {
  id: string;
  vehicleId: string;
  type: DocumentType;
  documentNumber: string | null;
  issueDate: Date | null;
  expiryDate: Date | null;
}

export interface Expense {
  id: string;
  vehicleId: string;
  category: string;
  description: string;
  amount: number;
  date: Date;
}

export interface CommissionRule {
  id: string;
  name: string;
  minProfitMargin: number;
  maxProfitMargin: number | null;
  commissionRate: number;
  isActive: boolean;
}

export type IntakeStep = 'vehicle-info' | 'defects' | 'images' | 'preparation' | 'review';

export const STATUS_LABELS: Record<VehicleStatus, string> = {
  [VehicleStatus.INTAKE]: '入库中',
  [VehicleStatus.INSPECTION]: '检测中',
  [VehicleStatus.PREPARATION]: '整备中',
  [VehicleStatus.READY]: '待售',
  [VehicleStatus.SOLD]: '已售出',
};

export const STATUS_COLORS: Record<VehicleStatus, string> = {
  [VehicleStatus.INTAKE]: 'bg-blue-100 text-blue-800',
  [VehicleStatus.INSPECTION]: 'bg-yellow-100 text-yellow-800',
  [VehicleStatus.PREPARATION]: 'bg-orange-100 text-orange-800',
  [VehicleStatus.READY]: 'bg-green-100 text-green-800',
  [VehicleStatus.SOLD]: 'bg-gray-100 text-gray-800',
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  [DocumentType.REGISTRATION]: '行驶证',
  [DocumentType.INSURANCE]: '交强险',
  [DocumentType.INSPECTION]: '年检',
};

export const SEVERITY_OPTIONS = [
  { value: '轻微', label: '轻微', color: 'bg-green-100 text-green-800' },
  { value: '中等', label: '中等', color: 'bg-yellow-100 text-yellow-800' },
  { value: '严重', label: '严重', color: 'bg-red-100 text-red-800' },
];

export const DEFECT_CATEGORIES = [
  '外观',
  '内饰',
  '发动机',
  '变速箱',
  '底盘',
  '电气',
  '轮胎',
  '其他',
];

export const PREPARATION_CATEGORIES = [
  '外观修复',
  '内饰清洁',
  '保养',
  '美容',
  '轮胎',
  '电子',
  '检测',
  '其他',
];
