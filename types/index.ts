import type { Gender, Season, PatternCategory, PatternStatus, OrderStatus, Priority } from '@prisma/client'

export interface Customer {
  id: string
  name: string
  phone: string | null
  gender: Gender | null
  birthYear: number | null
  avatar: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface MeasurementGroup {
  id: string
  name: string
  description?: string
  fields: MeasurementField[]
}

export interface MeasurementField {
  id: string
  name: string
  code: string
  unit: 'cm' | 'mm' | 'm'
  description?: string
  groupId: string
  minValue?: number
  maxValue?: number
}

export interface MeasurementValue {
  fieldCode: string
  value: number | null
}

export interface MeasurementWithComparison {
  id: string
  customerId: string
  season: Season
  version: number
  measuredAt: string
  measuredBy: string | null
  notes: string | null
  isLatest: boolean
  
  values: Record<string, number | null>
  previousVersion?: {
    version: number
    measuredAt: string
    values: Record<string, number | null>
  }
  differences?: Record<string, {
    current: number | null
    previous: number | null
    difference: number | null
    percentage: number | null
  }>
}

export interface Pattern {
  id: string
  customerId: string
  name: string
  code: string | null
  category: PatternCategory
  season: Season | null
  version: number
  description: string | null
  
  fileUrl: string | null
  fileName: string | null
  fileType: string | null
  fileSize: bigint | null
  
  fabricConsumption: number | null
  fabricType: string | null
  fabricWidth: number | null
  liningConsumption: number | null
  interfacingConsumption: number | null
  
  isLatest: boolean
  status: PatternStatus
  
  tags: string[]
  modifications: PatternModification[]
  
  createdAt: string
  updatedAt: string
}

export interface PatternModification {
  id: string
  patternId: string
  version: number
  modifiedAt: string
  modifiedBy: string | null
  description: string
  reason: string | null
  beforeImageUrl: string | null
  afterImageUrl: string | null
  changes: Record<string, unknown> | null
  createdAt: string
}

export interface TimelineEvent {
  id: string
  type: 'creation' | 'modification' | 'measurement' | 'order'
  date: string
  title: string
  description: string
  icon: string
  metadata?: Record<string, unknown>
}

export type SeasonLabel = '春季' | '夏季' | '秋季' | '冬季' | '四季'

export const SEASON_LABELS: Record<Season, SeasonLabel> = {
  SPRING: '春季',
  SUMMER: '夏季',
  AUTUMN: '秋季',
  WINTER: '冬季',
  ALL_SEASON: '四季'
}

export const PATTERN_CATEGORY_LABELS: Record<PatternCategory, string> = {
  SHIRT: '衬衫',
  JACKET: '夹克',
  TROUSERS: '西裤',
  VEST: '马甲',
  COAT: '大衣',
  DRESS: '连衣裙',
  SKIRT: '裙子',
  SUIT: '西装套装',
  OTHER: '其他'
}

export const PATTERN_STATUS_LABELS: Record<PatternStatus, string> = {
  DRAFT: '草稿',
  ACTIVE: '活跃',
  ARCHIVED: '已归档',
  OBSOLETE: '已废弃'
}

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: '男',
  FEMALE: '女',
  UNKNOWN: '未知'
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: '待确认',
  MEASURED: '已量体',
  CUTTING: '裁剪中',
  SEWING: '缝制中',
  FINISHING: '整烫中',
  QC: '质检中',
  READY: '待取件',
  DELIVERED: '已交付',
  CANCELLED: '已取消'
}

export const MEASUREMENT_GROUPS: MeasurementGroup[] = [
  {
    id: 'basic',
    name: '基础数据',
    description: '身高、体重等基础信息',
    fields: [
      { id: 'height', name: '身高', code: 'height', unit: 'cm', groupId: 'basic', minValue: 100, maxValue: 220 },
      { id: 'weight', name: '体重', code: 'weight', unit: 'cm', groupId: 'basic', minValue: 30, maxValue: 200 }
    ]
  },
  {
    id: 'head',
    name: '头部与颈部',
    fields: [
      { id: 'headCircumference', name: '头围', code: 'headCircumference', unit: 'cm', groupId: 'head', minValue: 40, maxValue: 70 },
      { id: 'neckCircumference', name: '颈围', code: 'neckCircumference', unit: 'cm', groupId: 'head', minValue: 25, maxValue: 50 },
      { id: 'neckWidth', name: '颈宽', code: 'neckWidth', unit: 'cm', groupId: 'head', minValue: 8, maxValue: 20 },
      { id: 'neckDepth', name: '颈深', code: 'neckDepth', unit: 'cm', groupId: 'head', minValue: 5, maxValue: 15 }
    ]
  },
  {
    id: 'shoulder',
    name: '肩部',
    fields: [
      { id: 'shoulderWidth', name: '肩宽', code: 'shoulderWidth', unit: 'cm', groupId: 'shoulder', minValue: 25, maxValue: 55 },
      { id: 'shoulderSlope', name: '肩斜', code: 'shoulderSlope', unit: 'cm', groupId: 'shoulder', minValue: 1, maxValue: 10 },
      { id: 'shoulderLength', name: '肩长', code: 'shoulderLength', unit: 'cm', groupId: 'shoulder', minValue: 10, maxValue: 25 },
      { id: 'frontShoulderWidth', name: '前肩宽', code: 'frontShoulderWidth', unit: 'cm', groupId: 'shoulder', minValue: 20, maxValue: 50 },
      { id: 'backShoulderWidth', name: '后肩宽', code: 'backShoulderWidth', unit: 'cm', groupId: 'shoulder', minValue: 20, maxValue: 50 }
    ]
  },
  {
    id: 'chest',
    name: '胸部与胸围',
    fields: [
      { id: 'bustCircumference', name: '胸围', code: 'bustCircumference', unit: 'cm', groupId: 'chest', minValue: 60, maxValue: 140 },
      { id: 'bustWidth', name: '胸宽', code: 'bustWidth', unit: 'cm', groupId: 'chest', minValue: 20, maxValue: 50 },
      { id: 'bustDepth', name: '胸深', code: 'bustDepth', unit: 'cm', groupId: 'chest', minValue: 8, maxValue: 30 },
      { id: 'bustHeight', name: '胸高', code: 'bustHeight', unit: 'cm', groupId: 'chest', minValue: 15, maxValue: 35 },
      { id: 'bustPointDistance', name: '胸距', code: 'bustPointDistance', unit: 'cm', groupId: 'chest', minValue: 10, maxValue: 25 },
      { id: 'upperChestCircumference', name: '上胸围', code: 'upperChestCircumference', unit: 'cm', groupId: 'chest', minValue: 60, maxValue: 130 },
      { id: 'chestWidth', name: '胸宽', code: 'chestWidth', unit: 'cm', groupId: 'chest', minValue: 20, maxValue: 50 },
      { id: 'chestDepth', name: '胸深', code: 'chestDepth', unit: 'cm', groupId: 'chest', minValue: 8, maxValue: 30 }
    ]
  },
  {
    id: 'waist',
    name: '腰部',
    fields: [
      { id: 'waistCircumference', name: '腰围', code: 'waistCircumference', unit: 'cm', groupId: 'waist', minValue: 50, maxValue: 130 },
      { id: 'waistWidth', name: '腰宽', code: 'waistWidth', unit: 'cm', groupId: 'waist', minValue: 15, maxValue: 45 },
      { id: 'waistDepth', name: '腰深', code: 'waistDepth', unit: 'cm', groupId: 'waist', minValue: 5, maxValue: 20 },
      { id: 'waistHeight', name: '腰高', code: 'waistHeight', unit: 'cm', groupId: 'waist', minValue: 80, maxValue: 120 }
    ]
  },
  {
    id: 'hip',
    name: '臀部',
    fields: [
      { id: 'hipCircumference', name: '臀围', code: 'hipCircumference', unit: 'cm', groupId: 'hip', minValue: 70, maxValue: 140 },
      { id: 'hipWidth', name: '臀宽', code: 'hipWidth', unit: 'cm', groupId: 'hip', minValue: 25, maxValue: 50 },
      { id: 'hipDepth', name: '臀深', code: 'hipDepth', unit: 'cm', groupId: 'hip', minValue: 8, maxValue: 25 },
      { id: 'hipHeight', name: '臀高', code: 'hipHeight', unit: 'cm', groupId: 'hip', minValue: 50, maxValue: 90 }
    ]
  },
  {
    id: 'torso',
    name: '躯干长',
    fields: [
      { id: 'backLength', name: '背长', code: 'backLength', unit: 'cm', groupId: 'torso', minValue: 30, maxValue: 60 },
      { id: 'frontLength', name: '前长', code: 'frontLength', unit: 'cm', groupId: 'torso', minValue: 30, maxValue: 60 },
      { id: 'fullLength', name: '总长', code: 'fullLength', unit: 'cm', groupId: 'torso', minValue: 50, maxValue: 100 }
    ]
  },
  {
    id: 'arm',
    name: '手臂',
    fields: [
      { id: 'sleeveLength', name: '袖长', code: 'sleeveLength', unit: 'cm', groupId: 'arm', minValue: 30, maxValue: 70 },
      { id: 'upperArmCircumference', name: '上臂围', code: 'upperArmCircumference', unit: 'cm', groupId: 'arm', minValue: 20, maxValue: 45 },
      { id: 'elbowCircumference', name: '肘围', code: 'elbowCircumference', unit: 'cm', groupId: 'arm', minValue: 15, maxValue: 35 },
      { id: 'wristCircumference', name: '腕围', code: 'wristCircumference', unit: 'cm', groupId: 'arm', minValue: 12, maxValue: 25 },
      { id: 'sleeveCapHeight', name: '袖山高', code: 'sleeveCapHeight', unit: 'cm', groupId: 'arm', minValue: 8, maxValue: 20 },
      { id: 'bicepCircumference', name: '臂围', code: 'bicepCircumference', unit: 'cm', groupId: 'arm', minValue: 20, maxValue: 45 }
    ]
  },
  {
    id: 'crotch',
    name: '裆部',
    fields: [
      { id: 'crotchDepth', name: '裆深', code: 'crotchDepth', unit: 'cm', groupId: 'crotch', minValue: 15, maxValue: 35 },
      { id: 'crotchLength', name: '裆长', code: 'crotchLength', unit: 'cm', groupId: 'crotch', minValue: 40, maxValue: 80 }
    ]
  },
  {
    id: 'leg',
    name: '腿部',
    fields: [
      { id: 'thighCircumference', name: '大腿围', code: 'thighCircumference', unit: 'cm', groupId: 'leg', minValue: 40, maxValue: 80 },
      { id: 'kneeCircumference', name: '膝围', code: 'kneeCircumference', unit: 'cm', groupId: 'leg', minValue: 25, maxValue: 50 },
      { id: 'calfCircumference', name: '小腿围', code: 'calfCircumference', unit: 'cm', groupId: 'leg', minValue: 20, maxValue: 50 },
      { id: 'ankleCircumference', name: '踝围', code: 'ankleCircumference', unit: 'cm', groupId: 'leg', minValue: 15, maxValue: 30 },
      { id: 'inseam', name: '内长', code: 'inseam', unit: 'cm', groupId: 'leg', minValue: 60, maxValue: 100 },
      { id: 'outseam', name: '外长', code: 'outseam', unit: 'cm', groupId: 'leg', minValue: 80, maxValue: 120 },
      { id: 'kneeHeight', name: '膝高', code: 'kneeHeight', unit: 'cm', groupId: 'leg', minValue: 35, maxValue: 55 },
      { id: 'calfHeight', name: '腿肚高', code: 'calfHeight', unit: 'cm', groupId: 'leg', minValue: 20, maxValue: 40 }
    ]
  },
  {
    id: 'hand',
    name: '手部',
    fields: [
      { id: 'handLength', name: '手长', code: 'handLength', unit: 'cm', groupId: 'hand', minValue: 15, maxValue: 25 },
      { id: 'handWidth', name: '手宽', code: 'handWidth', unit: 'cm', groupId: 'hand', minValue: 6, maxValue: 12 }
    ]
  },
  {
    id: 'foot',
    name: '足部',
    fields: [
      { id: 'footLength', name: '脚长', code: 'footLength', unit: 'cm', groupId: 'foot', minValue: 20, maxValue: 30 },
      { id: 'footWidth', name: '脚宽', code: 'footWidth', unit: 'cm', groupId: 'foot', minValue: 7, maxValue: 12 },
      { id: 'ankleHeight', name: '踝高', code: 'ankleHeight', unit: 'cm', groupId: 'foot', minValue: 5, maxValue: 12 }
    ]
  },
  {
    id: 'rise',
    name: '裤腰相关',
    fields: [
      { id: 'riseFront', name: '前浪', code: 'riseFront', unit: 'cm', groupId: 'rise', minValue: 15, maxValue: 35 },
      { id: 'riseBack', name: '后浪', code: 'riseBack', unit: 'cm', groupId: 'rise', minValue: 20, maxValue: 40 },
      { id: 'totalRise', name: '总浪', code: 'totalRise', unit: 'cm', groupId: 'rise', minValue: 40, maxValue: 70 }
    ]
  }
]
