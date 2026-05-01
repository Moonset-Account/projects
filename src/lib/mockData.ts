import { subDays, subHours, addDays, startOfDay } from 'date-fns';
import { generateRandomValue, calculateHealthPercentage } from './utils';
import { ParameterType, MaintenanceType, AlertSeverity, AlertStatus } from '../generated/prisma';

export interface Sensor {
  id: string;
  poolId: string;
  parameterType: ParameterType;
  name: string;
  description: string | null;
  unit: string;
  minValue: number;
  maxValue: number;
  thresholdMin: number;
  thresholdMax: number;
  isActive: boolean;
}

export interface WaterReading {
  id: string;
  sensorId: string;
  parameterType: ParameterType;
  value: number;
  unit: string;
  isManual: boolean;
  isAnomaly: boolean;
  notes: string | null;
  recordedAt: Date;
}

export interface Filter {
  id: string;
  poolId: string;
  name: string;
  type: string;
  expectedLifeDays: number;
  currentLifeDays: number;
  lastReplacementDate: Date;
  estimatedReplaceDate: Date;
  healthPercentage: number;
  status: string;
  isActive: boolean;
}

export interface MaintenancePlan {
  id: string;
  poolId: string;
  title: string;
  description: string | null;
  type: MaintenanceType;
  scheduledDate: Date;
  isRecurring: boolean;
  recurrencePattern: string | null;
  isCompleted: boolean;
  notes: string | null;
}

export interface MaintenanceRecord {
  id: string;
  poolId: string;
  filterId: string | null;
  title: string;
  type: MaintenanceType;
  description: string | null;
  performedBy: string | null;
  performedAt: Date;
  notes: string | null;
  cost: number | null;
}

export interface Alert {
  id: string;
  poolId: string;
  title: string;
  description: string | null;
  severity: AlertSeverity;
  status: AlertStatus;
  relatedSensorId: string | null;
  relatedFilterId: string | null;
  acknowledgedBy: string | null;
  acknowledgedAt: Date | null;
  resolvedBy: string | null;
  resolvedAt: Date | null;
  resolutionNotes: string | null;
  createdAt: Date;
}

const now = new Date();

export const mockSensors: Sensor[] = [
  {
    id: 'sensor-ph',
    poolId: 'pool-1',
    parameterType: ParameterType.PH,
    name: 'pH值传感器',
    description: '监测池水酸碱度',
    unit: 'pH',
    minValue: 0,
    maxValue: 14,
    thresholdMin: 7.2,
    thresholdMax: 7.8,
    isActive: true,
  },
  {
    id: 'sensor-chlorine',
    poolId: 'pool-1',
    parameterType: ParameterType.CHLORINE,
    name: '余氯传感器',
    description: '监测水中游离氯含量',
    unit: 'mg/L',
    minValue: 0,
    maxValue: 10,
    thresholdMin: 0.3,
    thresholdMax: 0.5,
    isActive: true,
  },
  {
    id: 'sensor-temperature',
    poolId: 'pool-1',
    parameterType: ParameterType.TEMPERATURE,
    name: '水温传感器',
    description: '监测池水温度',
    unit: '°C',
    minValue: 0,
    maxValue: 50,
    thresholdMin: 26,
    thresholdMax: 28,
    isActive: true,
  },
  {
    id: 'sensor-turbidity',
    poolId: 'pool-1',
    parameterType: ParameterType.TURBIDITY,
    name: '浊度传感器',
    description: '监测水的浑浊度',
    unit: 'NTU',
    minValue: 0,
    maxValue: 100,
    thresholdMin: 0,
    thresholdMax: 5,
    isActive: true,
  },
  {
    id: 'sensor-tds',
    poolId: 'pool-1',
    parameterType: ParameterType.TDS,
    name: '总溶解固体传感器',
    description: '监测水中总溶解固体含量',
    unit: 'mg/L',
    minValue: 0,
    maxValue: 10000,
    thresholdMin: 100,
    thresholdMax: 1000,
    isActive: true,
  },
  {
    id: 'sensor-orp',
    poolId: 'pool-1',
    parameterType: ParameterType.ORP,
    name: '氧化还原电位传感器',
    description: '监测水的氧化还原电位',
    unit: 'mV',
    minValue: -1000,
    maxValue: 2000,
    thresholdMin: 650,
    thresholdMax: 850,
    isActive: true,
  },
];

export const generateWaterReadings = (
  sensorId: string,
  parameterType: ParameterType,
  days: number = 7
): WaterReading[] => {
  const readings: WaterReading[] = [];
  const sensor = mockSensors.find(s => s.id === sensorId);
  
  if (!sensor) return readings;

  for (let day = 0; day < days; day++) {
    const currentDate = subDays(now, day);
    
    for (let hour = 0; hour < 24; hour++) {
      const readingTime = new Date(currentDate);
      readingTime.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
      
      let value: number;
      let isAnomaly = false;
      
      switch (parameterType) {
        case ParameterType.PH:
          value = 7.2 + Math.random() * 0.6 + (Math.random() > 0.9 ? (Math.random() > 0.5 ? 1 : -1) * Math.random() : 0);
          isAnomaly = value < 7.0 || value > 8.0;
          break;
        case ParameterType.CHLORINE:
          value = 0.3 + Math.random() * 0.3 + (Math.random() > 0.9 ? (Math.random() > 0.5 ? 0.5 : -0.2) : 0);
          isAnomaly = value < 0.1 || value > 1.0;
          break;
        case ParameterType.TEMPERATURE:
          value = 26 + Math.random() * 2 + (Math.random() > 0.95 ? (Math.random() > 0.5 ? 3 : -3) : 0);
          isAnomaly = value < 24 || value > 30;
          break;
        case ParameterType.TURBIDITY:
          value = Math.random() * 3 + (Math.random() > 0.9 ? Math.random() * 5 : 0);
          isAnomaly = value > 5;
          break;
        case ParameterType.TDS:
          value = 200 + Math.random() * 500 + (Math.random() > 0.95 ? Math.random() * 1000 : 0);
          isAnomaly = value > 1000;
          break;
        case ParameterType.ORP:
          value = 680 + Math.random() * 140 + (Math.random() > 0.9 ? (Math.random() > 0.5 ? 200 : -100) : 0);
          isAnomaly = value < 600 || value > 900;
          break;
        default:
          value = 0;
      }

      readings.push({
        id: `reading-${sensorId}-${day}-${hour}`,
        sensorId,
        parameterType,
        value: parseFloat(value.toFixed(2)),
        unit: sensor.unit,
        isManual: Math.random() > 0.9,
        isAnomaly,
        notes: isAnomaly ? `数值异常: ${value.toFixed(2)} ${sensor.unit}` : null,
        recordedAt: readingTime,
      });
    }
  }

  return readings;
};

export const mockFilters: Filter[] = [
  {
    id: 'filter-1',
    poolId: 'pool-1',
    name: '主循环沙滤器 #1',
    type: '沙滤器',
    expectedLifeDays: 365,
    currentLifeDays: 280,
    lastReplacementDate: subDays(now, 280),
    estimatedReplaceDate: addDays(subDays(now, 280), 365),
    healthPercentage: calculateHealthPercentage(280, 365),
    status: '正常',
    isActive: true,
  },
  {
    id: 'filter-2',
    poolId: 'pool-1',
    name: '硅藻土过滤器 #2',
    type: '硅藻土',
    expectedLifeDays: 180,
    currentLifeDays: 150,
    lastReplacementDate: subDays(now, 150),
    estimatedReplaceDate: addDays(subDays(now, 150), 180),
    healthPercentage: calculateHealthPercentage(150, 180),
    status: '需要关注',
    isActive: true,
  },
  {
    id: 'filter-3',
    poolId: 'pool-1',
    name: '高精度滤芯过滤器',
    type: '滤芯式',
    expectedLifeDays: 90,
    currentLifeDays: 85,
    lastReplacementDate: subDays(now, 85),
    estimatedReplaceDate: addDays(subDays(now, 85), 90),
    healthPercentage: calculateHealthPercentage(85, 90),
    status: '即将到期',
    isActive: true,
  },
];

export const mockMaintenancePlans: MaintenancePlan[] = [
  {
    id: 'plan-1',
    poolId: 'pool-1',
    title: '月度水质检测',
    description: '全面检测泳池水质各项指标',
    type: MaintenanceType.WATER_TEST,
    scheduledDate: addDays(startOfDay(now), 3),
    isRecurring: true,
    recurrencePattern: '每月',
    isCompleted: false,
    notes: null,
  },
  {
    id: 'plan-2',
    poolId: 'pool-1',
    title: '滤芯过滤器更换',
    description: '高精度滤芯过滤器已达到85%寿命，需要更换',
    type: MaintenanceType.FILTER_REPLACEMENT,
    scheduledDate: addDays(startOfDay(now), 5),
    isRecurring: false,
    recurrencePattern: null,
    isCompleted: false,
    notes: null,
  },
  {
    id: 'plan-3',
    poolId: 'pool-1',
    title: '沙滤器反冲洗',
    description: '定期对沙滤器进行反冲洗维护',
    type: MaintenanceType.FILTER_CLEANING,
    scheduledDate: addDays(startOfDay(now), 10),
    isRecurring: true,
    recurrencePattern: '每周',
    isCompleted: false,
    notes: null,
  },
  {
    id: 'plan-4',
    poolId: 'pool-1',
    title: '设备巡检',
    description: '检查所有水处理设备运行状态',
    type: MaintenanceType.EQUIPMENT_INSPECTION,
    scheduledDate: addDays(startOfDay(now), 7),
    isRecurring: true,
    recurrencePattern: '每周',
    isCompleted: false,
    notes: null,
  },
];

export const mockMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: 'record-1',
    poolId: 'pool-1',
    filterId: 'filter-1',
    title: 'pH值调节剂添加',
    type: MaintenanceType.CHEMICAL_ADDITION,
    description: 'pH值偏高，添加盐酸调节至正常范围',
    performedBy: '张技师',
    performedAt: subDays(now, 2),
    notes: '添加5L盐酸，pH值从7.9降至7.4',
    cost: 120,
  },
  {
    id: 'record-2',
    poolId: 'pool-1',
    filterId: 'filter-1',
    title: '沙滤器反冲洗',
    type: MaintenanceType.FILTER_CLEANING,
    description: '沙滤器压力过高，进行反冲洗',
    performedBy: '李技师',
    performedAt: subDays(now, 5),
    notes: '反冲洗15分钟，压力从0.4MPa降至0.2MPa',
    cost: 0,
  },
  {
    id: 'record-3',
    poolId: 'pool-1',
    filterId: null,
    title: '水质采样检测',
    type: MaintenanceType.WATER_TEST,
    description: '月度水质采样送第三方检测',
    performedBy: '王工程师',
    performedAt: subDays(now, 28),
    notes: '所有指标均符合国家标准',
    cost: 500,
  },
  {
    id: 'record-4',
    poolId: 'pool-1',
    filterId: null,
    title: '余氯补充',
    type: MaintenanceType.CHEMICAL_ADDITION,
    description: '雨天后余氯下降，补充次氯酸钠',
    performedBy: '张技师',
    performedAt: subDays(now, 3),
    notes: '添加10L次氯酸钠，余氯从0.1mg/L恢复至0.4mg/L',
    cost: 80,
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    poolId: 'pool-1',
    title: '高精度滤芯过滤器寿命不足',
    description: '高精度滤芯过滤器剩余寿命仅5.6%，建议尽快更换',
    severity: AlertSeverity.WARNING,
    status: AlertStatus.OPEN,
    relatedSensorId: null,
    relatedFilterId: 'filter-3',
    acknowledgedBy: null,
    acknowledgedAt: null,
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    createdAt: subHours(now, 12),
  },
  {
    id: 'alert-2',
    poolId: 'pool-1',
    title: 'pH值异常波动',
    description: '过去24小时pH值出现异常波动，范围: 7.0-8.2',
    severity: AlertSeverity.CRITICAL,
    status: AlertStatus.ACKNOWLEDGED,
    relatedSensorId: 'sensor-ph',
    relatedFilterId: null,
    acknowledgedBy: '张技师',
    acknowledgedAt: subHours(now, 2),
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    createdAt: subHours(now, 24),
  },
  {
    id: 'alert-3',
    poolId: 'pool-1',
    title: '余氯偏低',
    description: '余氯值连续3小时低于最低阈值0.3mg/L',
    severity: AlertSeverity.WARNING,
    status: AlertStatus.RESOLVED,
    relatedSensorId: 'sensor-chlorine',
    relatedFilterId: null,
    acknowledgedBy: '李技师',
    acknowledgedAt: subHours(now, 24),
    resolvedBy: '李技师',
    resolvedAt: subHours(now, 20),
    resolutionNotes: '已添加次氯酸钠，余氯恢复正常',
    createdAt: subHours(now, 28),
  },
  {
    id: 'alert-4',
    poolId: 'pool-1',
    title: '硅藻土过滤器寿命预警',
    description: '硅藻土过滤器剩余寿命16.7%，建议近期安排更换',
    severity: AlertSeverity.INFO,
    status: AlertStatus.OPEN,
    relatedSensorId: null,
    relatedFilterId: 'filter-2',
    acknowledgedBy: null,
    acknowledgedAt: null,
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    createdAt: subHours(now, 48),
  },
];

export const getDashboardStats = () => {
  const anomalyCount = mockAlerts.filter(a => a.status !== AlertStatus.RESOLVED).length;
  const activeFilters = mockFilters.filter(f => f.isActive).length;
  const upcomingPlans = mockMaintenancePlans.filter(p => !p.isCompleted).length;
  const normalSensors = mockSensors.filter(s => s.isActive).length;

  return {
    anomalyCount,
    activeFilters,
    upcomingPlans,
    normalSensors,
  };
};

export const getLatestReadings = () => {
  return mockSensors.map(sensor => {
    const readings = generateWaterReadings(sensor.id, sensor.parameterType, 1);
    const latestReading = readings[0];
    return {
      ...sensor,
      latestValue: latestReading?.value || 0,
      lastUpdated: latestReading?.recordedAt || now,
      isNormal: latestReading 
        ? latestReading.value >= sensor.thresholdMin && latestReading.value <= sensor.thresholdMax
        : true,
    };
  });
};
