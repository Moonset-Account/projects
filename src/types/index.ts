export interface Phone {
  id: string;
  imei: string;
  brand: string;
  model: string;
  storage: string;
  color: string;
  purchasePrice: number;
  salePrice?: number;
  status: PhoneStatus;
  createdAt: Date;
  updatedAt: Date;
  warrantyExpiry?: Date;
  inspection?: Inspection;
  repairs?: Repair[];
}

export type PhoneStatus = 'PENDING' | 'INSPECTION' | 'REPAIRING' | 'READY' | 'SOLD';

export interface Inspection {
  id: string;
  phoneId: string;
  conditionGrade: ConditionGrade;
  defectLevel: DefectLevel;
  estimatedValue: number;
  notes?: string;
  photos?: string[];
  createdAt: Date;
  updatedAt: Date;
  tests?: TestItem[];
}

export type ConditionGrade = 'A_PLUS' | 'A' | 'B_PLUS' | 'B' | 'C' | 'D';

export type DefectLevel = 'NONE' | 'MINOR' | 'MODERATE' | 'SEVERE' | 'CRITICAL';

export interface TestItem {
  id: string;
  inspectionId: string;
  category: TestCategory;
  name: string;
  passed: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TestCategory = 
  | 'DISPLAY'
  | 'CAMERA'
  | 'BATTERY'
  | 'CONNECTIVITY'
  | 'TOUCH'
  | 'SOUND'
  | 'BUTTONS'
  | 'FINGERPRINT'
  | 'NETWORK';

export interface Repair {
  id: string;
  phoneId: string;
  category: RepairCategory;
  item: string;
  cost: number;
  technician?: string;
  status: RepairStatus;
  completedAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type RepairCategory = 
  | 'DISPLAY'
  | 'BATTERY'
  | 'CAMERA'
  | 'CHARGING_PORT'
  | 'SOUND'
  | 'BUTTONS'
  | 'FRAME'
  | 'SOFTWARE';

export type RepairStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface ProfitData {
  purchasePrice: number;
  repairCosts: number;
  totalCost: number;
  salePrice: number;
  profit: number;
  profitMargin: number;
}

export interface TestCategoryItem {
  category: TestCategory;
  label: string;
  items: string[];
}

export const TEST_CATEGORIES: TestCategoryItem[] = [
  { category: 'DISPLAY', label: '屏幕显示', items: ['显示正常', '无坏点', '无漏光', '无色斑'] },
  { category: 'CAMERA', label: '摄像头', items: ['前置正常', '后置正常', '闪光灯正常', '对焦正常'] },
  { category: 'BATTERY', label: '电池', items: ['充电正常', '无鼓包', '健康度≥80%'] },
  { category: 'CONNECTIVITY', label: '连接', items: ['WiFi正常', '蓝牙正常', 'GPS正常', 'NFC正常'] },
  { category: 'TOUCH', label: '触控', items: ['触摸正常', '无断触', '边缘触摸正常'] },
  { category: 'SOUND', label: '声音', items: ['听筒正常', '扬声器正常', '麦克风正常'] },
  { category: 'BUTTONS', label: '按键', items: ['电源键正常', '音量键正常', '静音键正常'] },
  { category: 'FINGERPRINT', label: '指纹', items: ['指纹识别正常', '录入正常'] },
  { category: 'NETWORK', label: '网络', items: ['4G/5G正常', '通话正常', '信号正常'] },
];

export const CONDITION_GRADES: { value: ConditionGrade; label: string; discount: number }[] = [
  { value: 'A_PLUS', label: 'A+ (准新)', discount: 0.95 },
  { value: 'A', label: 'A (靓机)', discount: 0.85 },
  { value: 'B_PLUS', label: 'B+ (小花)', discount: 0.75 },
  { value: 'B', label: 'B (大花)', discount: 0.65 },
  { value: 'C', label: 'C (重花)', discount: 0.50 },
  { value: 'D', label: 'D (故障机)', discount: 0.30 },
];

export const DEFECT_LEVELS: { value: DefectLevel; label: string; color: string }[] = [
  { value: 'NONE', label: '无缺陷', color: 'success' },
  { value: 'MINOR', label: '轻微', color: 'primary' },
  { value: 'MODERATE', label: '中等', color: 'warning' },
  { value: 'SEVERE', label: '严重', color: 'danger' },
  { value: 'CRITICAL', label: '致命', color: 'danger' },
];

export const REPAIR_CATEGORIES: { value: RepairCategory; label: string }[] = [
  { value: 'DISPLAY', label: '屏幕维修' },
  { value: 'BATTERY', label: '电池更换' },
  { value: 'CAMERA', label: '摄像头维修' },
  { value: 'CHARGING_PORT', label: '充电口维修' },
  { value: 'SOUND', label: '声音维修' },
  { value: 'BUTTONS', label: '按键维修' },
  { value: 'FRAME', label: '外壳/框架' },
  { value: 'SOFTWARE', label: '软件问题' },
];

export const PHONE_STATUSES: { value: PhoneStatus; label: string; color: string }[] = [
  { value: 'PENDING', label: '待处理', color: 'warning' },
  { value: 'INSPECTION', label: '质检中', color: 'primary' },
  { value: 'REPAIRING', label: '维修中', color: 'warning' },
  { value: 'READY', label: '可销售', color: 'success' },
  { value: 'SOLD', label: '已售出', color: 'success' },
];
