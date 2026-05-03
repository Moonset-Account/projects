export type CropMaturity = 'unripe' | 'ripening' | 'ready' | 'overripe';

export interface Crop {
  id?: number;
  name: string;
  variety: string;
  maturity: CropMaturity;
  estimatedYield: number;
  actualYield?: number;
  unit: string;
  notes?: string;
  harvestBatchId?: number;
}

export interface BoxTemplate {
  id?: number;
  name: string;
  size: 'small' | 'medium' | 'large' | 'custom';
  description: string;
  price: number;
  defaultItems: BoxItem[];
}

export interface BoxItem {
  cropId: number;
  cropName: string;
  quantity: number;
  unit: string;
}

export interface ReplacementRule {
  id?: number;
  fromCropId: number;
  toCropId: number;
  priority: number;
  reason: string;
  effectiveFrom: Date;
  effectiveTo?: Date;
}

export interface HarvestBatch {
  id?: number;
  weekNumber: number;
  year: number;
  startDate: Date;
  endDate: Date;
  status: 'planning' | 'harvesting' | 'packing' | 'completed';
  totalBoxes: number;
  packedBoxes: number;
  notes?: string;
}

export interface Member {
  id?: number;
  name: string;
  phone: string;
  address: string;
  boxTemplateId: number;
  routeId?: number;
  subscriptionStatus: 'active' | 'paused' | 'cancelled';
  notes?: string;
}

export interface Route {
  id?: number;
  name: string;
  description: string;
  color: string;
  driverName?: string;
  estimatedDeliveryTime?: string;
}

export interface Delivery {
  id?: number;
  harvestBatchId: number;
  memberId: number;
  routeId: number;
  boxTemplateId: number;
  actualItems: BoxItem[];
  substitutedItems: SubstitutedItem[];
  status: 'pending' | 'out_for_delivery' | 'delivered' | 'failed';
  deliveryTime?: Date;
  signature?: string;
  photoUrl?: string;
  feedback?: Feedback;
}

export interface SubstitutedItem {
  originalCropId: number;
  originalCropName: string;
  originalQuantity: number;
  substitutedCropId: number;
  substitutedCropName: string;
  substitutedQuantity: number;
  reason: string;
}

export interface Feedback {
  satisfaction: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  comments?: string;
  submittedAt: Date;
}

export interface OutOfStockAlert {
  id?: number;
  cropId: number;
  cropName: string;
  requiredQuantity: number;
  availableQuantity: number;
  unit: string;
  harvestBatchId: number;
  status: 'active' | 'resolved';
  createdAt: Date;
  resolvedAt?: Date;
}
