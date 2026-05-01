import { CertificateStatus, UserRole } from '@prisma/client';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface CertificateListItem {
  id: string;
  certificateNumber: string;
  status: CertificateStatus;
  itemBrand: string;
  itemModel: string | null;
  itemCategory: string | null;
  appraisalDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CertificateDetail {
  id: string;
  certificateNumber: string;
  status: CertificateStatus;
  itemBrand: string;
  itemModel: string | null;
  itemSerialNumber: string | null;
  itemCategory: string | null;
  itemDescription: string | null;
  overallConclusion: string | null;
  appraisalDate: Date | null;
  expiresAt: Date | null;
  qrCodeUrl: string | null;
  watermarkText: string | null;
  createdAt: Date;
  updatedAt: Date;
  inspectionPoints: InspectionPointDetail[];
  versions: CertificateVersionDetail[];
  template: CertificateTemplateDetail | null;
  appraiser: UserDetail | null;
}

export interface InspectionPointDetail {
  id: string;
  name: string;
  description: string | null;
  result: string | null;
  isPass: boolean | null;
  orderIndex: number;
  images: InspectionImageDetail[];
}

export interface InspectionImageDetail {
  id: string;
  imageUrl: string;
  thumbnailUrl: string | null;
  caption: string | null;
  annotations: ImageAnnotationDetail[];
}

export interface ImageAnnotationDetail {
  id: string;
  x: number;
  y: number;
  width: number | null;
  height: number | null;
  text: string;
  color: string;
}

export interface CertificateVersionDetail {
  id: string;
  versionNumber: number;
  status: CertificateStatus;
  snapshot: Record<string, unknown>;
  createdBy: string | null;
  createdAt: Date;
}

export interface CertificateTemplateDetail {
  id: string;
  name: string;
  description: string | null;
  layout: Record<string, unknown>;
  isActive: boolean;
}

export interface UserDetail {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface CreateCertificateForm {
  itemBrand: string;
  itemModel?: string;
  itemSerialNumber?: string;
  itemCategory?: string;
  itemDescription?: string;
  templateId?: string;
  watermarkText?: string;
  inspectionPoints: CreateInspectionPointForm[];
}

export interface CreateInspectionPointForm {
  name: string;
  description?: string;
  result?: string;
  isPass?: boolean;
  orderIndex: number;
  images: CreateInspectionImageForm[];
}

export interface CreateInspectionImageForm {
  imageUrl: string;
  thumbnailUrl?: string;
  caption?: string;
  annotations?: CreateImageAnnotationForm[];
}

export interface CreateImageAnnotationForm {
  x: number;
  y: number;
  width?: number;
  height?: number;
  text: string;
  color?: string;
}

export interface UpdateCertificateForm extends Partial<CreateCertificateForm> {
  status?: CertificateStatus;
  overallConclusion?: string;
  appraisalDate?: Date;
  expiresAt?: Date;
}
