import { PlanType, LicenseStatus, DeviceStatus, ExpiryStrategy } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

export interface Plan {
  id: string;
  name: string;
  type: PlanType;
  description: string | null;
  maxDevices: number;
  validityDays: number;
  price: number;
  expiryStrategy: ExpiryStrategy;
  features: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface License {
  id: string;
  key: string;
  planId: string;
  status: LicenseStatus;
  maxDevices: number;
  usedDevices: number;
  expiryStrategy: ExpiryStrategy;
  validityDays: number;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
  note: string | null;
  batchId: string | null;
  plan?: Plan;
  devices?: Device[];
}

export interface Device {
  id: string;
  licenseId: string;
  deviceId: string;
  deviceName: string | null;
  deviceInfo: string | null;
  status: DeviceStatus;
  ipAddress: string | null;
  lastHeartbeatAt: string | null;
  boundAt: string;
  isAbnormal: boolean;
  abnormalReason: string | null;
  license?: License;
}

export interface OperationLog {
  id: string;
  licenseId: string | null;
  deviceId: string | null;
  action: string;
  operator: string;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export const mockPlans: Plan[] = [
  {
    id: uuidv4(),
    name: '免费版',
    type: PlanType.FREE,
    description: '适合个人测试和小型项目',
    maxDevices: 1,
    validityDays: 7,
    price: 0,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    features: '基础功能, 1台设备, 7天有效期',
    isActive: true,
    createdAt: dayjs().subtract(30, 'day').toISOString(),
    updatedAt: dayjs().subtract(10, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    name: '基础版',
    type: PlanType.BASIC,
    description: '适合个人开发者的入门选择',
    maxDevices: 2,
    validityDays: 30,
    price: 29.9,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    features: '全部基础功能, 2台设备, 30天有效期, 技术支持',
    isActive: true,
    createdAt: dayjs().subtract(60, 'day').toISOString(),
    updatedAt: dayjs().subtract(5, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    name: '专业版',
    type: PlanType.PRO,
    description: '适合专业开发者和小型团队',
    maxDevices: 5,
    validityDays: 90,
    price: 99.9,
    expiryStrategy: ExpiryStrategy.FROM_FIRST_USE,
    features: '全部功能, 5台设备, 90天有效期, 优先技术支持, API访问',
    isActive: true,
    createdAt: dayjs().subtract(90, 'day').toISOString(),
    updatedAt: dayjs().subtract(3, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    name: '企业版',
    type: PlanType.ENTERPRISE,
    description: '适合企业级应用',
    maxDevices: 20,
    validityDays: 365,
    price: 499.9,
    expiryStrategy: ExpiryStrategy.FROM_GENERATION,
    features: '全部功能, 20台设备, 365天有效期, 24/7技术支持, 定制化服务, SLA保障',
    isActive: true,
    createdAt: dayjs().subtract(120, 'day').toISOString(),
    updatedAt: dayjs().subtract(1, 'day').toISOString(),
  },
];

function generateLicenseKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let key = '';
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 5; j++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    if (i < 3) key += '-';
  }
  return key;
}

export const mockLicenses: License[] = [
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[1].id,
    status: LicenseStatus.ACTIVE,
    maxDevices: 2,
    usedDevices: 1,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    validityDays: 30,
    activatedAt: dayjs().subtract(15, 'day').toISOString(),
    expiresAt: dayjs().add(15, 'day').toISOString(),
    createdAt: dayjs().subtract(20, 'day').toISOString(),
    updatedAt: dayjs().subtract(15, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: '重要客户 - VIP用户',
    batchId: 'BATCH-' + dayjs().format('YYYYMMDD') + '-001',
    plan: mockPlans[1],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[2].id,
    status: LicenseStatus.ACTIVE,
    maxDevices: 5,
    usedDevices: 3,
    expiryStrategy: ExpiryStrategy.FROM_FIRST_USE,
    validityDays: 90,
    activatedAt: dayjs().subtract(45, 'day').toISOString(),
    expiresAt: dayjs().add(45, 'day').toISOString(),
    createdAt: dayjs().subtract(50, 'day').toISOString(),
    updatedAt: dayjs().subtract(45, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: null,
    batchId: 'BATCH-' + dayjs().subtract(1, 'month').format('YYYYMMDD') + '-002',
    plan: mockPlans[2],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[0].id,
    status: LicenseStatus.UNUSED,
    maxDevices: 1,
    usedDevices: 0,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    validityDays: 7,
    activatedAt: null,
    expiresAt: null,
    createdAt: dayjs().subtract(3, 'day').toISOString(),
    updatedAt: dayjs().subtract(3, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: '免费试用码',
    batchId: null,
    plan: mockPlans[0],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[1].id,
    status: LicenseStatus.EXPIRED,
    maxDevices: 2,
    usedDevices: 2,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    validityDays: 30,
    activatedAt: dayjs().subtract(60, 'day').toISOString(),
    expiresAt: dayjs().subtract(30, 'day').toISOString(),
    createdAt: dayjs().subtract(65, 'day').toISOString(),
    updatedAt: dayjs().subtract(30, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: null,
    batchId: 'BATCH-' + dayjs().subtract(2, 'month').format('YYYYMMDD') + '-001',
    plan: mockPlans[1],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[3].id,
    status: LicenseStatus.ACTIVE,
    maxDevices: 20,
    usedDevices: 8,
    expiryStrategy: ExpiryStrategy.FROM_GENERATION,
    validityDays: 365,
    activatedAt: dayjs().subtract(120, 'day').toISOString(),
    expiresAt: dayjs().add(245, 'day').toISOString(),
    createdAt: dayjs().subtract(120, 'day').toISOString(),
    updatedAt: dayjs().subtract(120, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: '企业大客户 - 年度订阅',
    batchId: 'BATCH-' + dayjs().subtract(4, 'month').format('YYYYMMDD') + '-001',
    plan: mockPlans[3],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[1].id,
    status: LicenseStatus.REVOKED,
    maxDevices: 2,
    usedDevices: 1,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    validityDays: 30,
    activatedAt: dayjs().subtract(10, 'day').toISOString(),
    expiresAt: dayjs().add(20, 'day').toISOString(),
    createdAt: dayjs().subtract(15, 'day').toISOString(),
    updatedAt: dayjs().subtract(5, 'day').toISOString(),
    revokedAt: dayjs().subtract(5, 'day').toISOString(),
    revokedReason: '用户申请退款',
    note: '已处理退款',
    batchId: null,
    plan: mockPlans[1],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[0].id,
    status: LicenseStatus.UNUSED,
    maxDevices: 1,
    usedDevices: 0,
    expiryStrategy: ExpiryStrategy.FROM_ACTIVATION,
    validityDays: 7,
    activatedAt: null,
    expiresAt: null,
    createdAt: dayjs().subtract(1, 'day').toISOString(),
    updatedAt: dayjs().subtract(1, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: null,
    batchId: null,
    plan: mockPlans[0],
  },
  {
    id: uuidv4(),
    key: generateLicenseKey(),
    planId: mockPlans[2].id,
    status: LicenseStatus.ACTIVE,
    maxDevices: 5,
    usedDevices: 5,
    expiryStrategy: ExpiryStrategy.FROM_FIRST_USE,
    validityDays: 90,
    activatedAt: dayjs().subtract(30, 'day').toISOString(),
    expiresAt: dayjs().add(60, 'day').toISOString(),
    createdAt: dayjs().subtract(35, 'day').toISOString(),
    updatedAt: dayjs().subtract(30, 'day').toISOString(),
    revokedAt: null,
    revokedReason: null,
    note: '设备已满',
    batchId: 'BATCH-' + dayjs().format('YYYYMMDD') + '-003',
    plan: mockPlans[2],
  },
];

function generateDeviceId(): string {
  return uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase();
}

function generateIP(): string {
  return `${Math.floor(Math.random() * 255) + 1}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
}

export const mockDevices: Device[] = [
  {
    id: uuidv4(),
    licenseId: mockLicenses[0].id,
    deviceId: generateDeviceId(),
    deviceName: 'MacBook Pro 14"',
    deviceInfo: 'macOS Sonoma 14.3, Chrome 121.0.6167.139',
    status: DeviceStatus.ONLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(2, 'minute').toISOString(),
    boundAt: dayjs().subtract(15, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[1].id,
    deviceId: generateDeviceId(),
    deviceName: 'Windows PC',
    deviceInfo: 'Windows 11 Pro, Firefox 122.0',
    status: DeviceStatus.ONLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(5, 'minute').toISOString(),
    boundAt: dayjs().subtract(45, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[1].id,
    deviceId: generateDeviceId(),
    deviceName: 'iPhone 15 Pro',
    deviceInfo: 'iOS 17.3, Safari',
    status: DeviceStatus.OFFLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(3, 'hour').toISOString(),
    boundAt: dayjs().subtract(40, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[1].id,
    deviceId: generateDeviceId(),
    deviceName: 'iPad Air',
    deviceInfo: 'iPadOS 17.3, Safari',
    status: DeviceStatus.ABNORMAL,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(2, 'day').toISOString(),
    boundAt: dayjs().subtract(35, 'day').toISOString(),
    isAbnormal: true,
    abnormalReason: 'IP地址异常变化 - 疑似设备克隆',
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[4].id,
    deviceId: generateDeviceId(),
    deviceName: 'Server - Production 01',
    deviceInfo: 'Ubuntu 22.04 LTS, Node.js 20.10.0',
    status: DeviceStatus.ONLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(1, 'minute').toISOString(),
    boundAt: dayjs().subtract(120, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[4].id,
    deviceId: generateDeviceId(),
    deviceName: 'Server - Production 02',
    deviceInfo: 'Ubuntu 22.04 LTS, Node.js 20.10.0',
    status: DeviceStatus.ONLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(1, 'minute').toISOString(),
    boundAt: dayjs().subtract(118, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[4].id,
    deviceId: generateDeviceId(),
    deviceName: 'Dev Workstation',
    deviceInfo: 'Windows 10 Pro, VS Code 1.86',
    status: DeviceStatus.OFFLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(12, 'hour').toISOString(),
    boundAt: dayjs().subtract(100, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[3].id,
    deviceId: generateDeviceId(),
    deviceName: 'Old Laptop',
    deviceInfo: 'Windows 7, Chrome 90',
    status: DeviceStatus.OFFLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(30, 'day').toISOString(),
    boundAt: dayjs().subtract(60, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[7].id,
    deviceId: generateDeviceId(),
    deviceName: 'Desktop PC',
    deviceInfo: 'Linux Mint, Firefox 122',
    status: DeviceStatus.ONLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(10, 'minute').toISOString(),
    boundAt: dayjs().subtract(30, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[7].id,
    deviceId: generateDeviceId(),
    deviceName: 'Test VM',
    deviceInfo: 'CentOS 7, Docker',
    status: DeviceStatus.ONLINE,
    ipAddress: generateIP(),
    lastHeartbeatAt: dayjs().subtract(8, 'minute').toISOString(),
    boundAt: dayjs().subtract(25, 'day').toISOString(),
    isAbnormal: false,
    abnormalReason: null,
  },
];

export const mockOperationLogs: OperationLog[] = [
  {
    id: uuidv4(),
    licenseId: mockLicenses[0].id,
    deviceId: null,
    action: 'GENERATE',
    operator: '管理员',
    details: '批量生成激活码: BATCH-20260429-001, 数量: 10个',
    ipAddress: generateIP(),
    createdAt: dayjs().subtract(20, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[0].id,
    deviceId: mockDevices[0].id,
    action: 'BIND',
    operator: '系统',
    details: `设备绑定: ${mockDevices[0].deviceName} (${mockDevices[0].deviceId})`,
    ipAddress: mockDevices[0].ipAddress,
    createdAt: dayjs().subtract(15, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[5].id,
    deviceId: null,
    action: 'REVOKE',
    operator: '管理员',
    details: '吊销激活码, 原因: 用户申请退款',
    ipAddress: generateIP(),
    createdAt: dayjs().subtract(5, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[1].id,
    deviceId: mockDevices[3].id,
    action: 'FORCE_OFFLINE',
    operator: '管理员',
    details: `强制下线异常设备: ${mockDevices[3].deviceName}, 原因: ${mockDevices[3].abnormalReason}`,
    ipAddress: generateIP(),
    createdAt: dayjs().subtract(1, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[4].id,
    deviceId: null,
    action: 'ACTIVATE',
    operator: '系统',
    details: '激活码首次激活 - 企业版年度订阅',
    ipAddress: generateIP(),
    createdAt: dayjs().subtract(120, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    licenseId: null,
    deviceId: null,
    action: 'IMPORT',
    operator: '管理员',
    details: '批量导入激活码: 从文件导入, 数量: 50个',
    ipAddress: generateIP(),
    createdAt: dayjs().subtract(60, 'day').toISOString(),
  },
  {
    id: uuidv4(),
    licenseId: mockLicenses[2].id,
    deviceId: null,
    action: 'EXTEND',
    operator: '管理员',
    details: '延长有效期: 从7天延长至30天',
    ipAddress: generateIP(),
    createdAt: dayjs().subtract(1, 'hour').toISOString(),
  },
];
