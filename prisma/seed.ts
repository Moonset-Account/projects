import { PrismaClient, ParameterType, MaintenanceType, AlertSeverity, AlertStatus } from '../src/generated/prisma';
import { addDays, subDays, subHours, startOfDay, format } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('开始清理现有数据...');
  
  await prisma.alert.deleteMany();
  await prisma.maintenanceRecord.deleteMany();
  await prisma.maintenancePlan.deleteMany();
  await prisma.filter.deleteMany();
  await prisma.waterReading.deleteMany();
  await prisma.waterSensor.deleteMany();
  await prisma.pool.deleteMany();

  console.log('创建游泳池数据...');
  
  const pool = await prisma.pool.create({
    data: {
      name: '主游泳池',
      description: '50米标准比赛池，可容纳2000立方米水',
      volume: 2000,
    },
  });

  console.log('创建传感器数据...');
  
  const sensors = [
    {
      parameterType: ParameterType.PH,
      name: 'pH值传感器',
      description: '监测池水酸碱度',
      unit: 'pH',
      minValue: 0,
      maxValue: 14,
      thresholdMin: 7.2,
      thresholdMax: 7.8,
    },
    {
      parameterType: ParameterType.CHLORINE,
      name: '余氯传感器',
      description: '监测水中游离氯含量',
      unit: 'mg/L',
      minValue: 0,
      maxValue: 10,
      thresholdMin: 0.3,
      thresholdMax: 0.5,
    },
    {
      parameterType: ParameterType.TEMPERATURE,
      name: '水温传感器',
      description: '监测池水温度',
      unit: '°C',
      minValue: 0,
      maxValue: 50,
      thresholdMin: 26,
      thresholdMax: 28,
    },
    {
      parameterType: ParameterType.TURBIDITY,
      name: '浊度传感器',
      description: '监测水的浑浊度',
      unit: 'NTU',
      minValue: 0,
      maxValue: 100,
      thresholdMin: 0,
      thresholdMax: 5,
    },
    {
      parameterType: ParameterType.TDS,
      name: '总溶解固体传感器',
      description: '监测水中总溶解固体含量',
      unit: 'mg/L',
      minValue: 0,
      maxValue: 10000,
      thresholdMin: 100,
      thresholdMax: 1000,
    },
    {
      parameterType: ParameterType.ORP,
      name: '氧化还原电位传感器',
      description: '监测水的氧化还原电位',
      unit: 'mV',
      minValue: -1000,
      maxValue: 2000,
      thresholdMin: 650,
      thresholdMax: 850,
    },
  ];

  const createdSensors = [];
  for (const sensor of sensors) {
    const created = await prisma.waterSensor.create({
      data: {
        ...sensor,
        poolId: pool.id,
      },
    });
    createdSensors.push(created);
  }

  console.log('创建水质读数数据（过去7天，每小时一个读数）...');
  
  const now = new Date();
  const readings = [];
  
  for (let day = 0; day < 7; day++) {
    const currentDate = subDays(now, day);
    
    for (let hour = 0; hour < 24; hour++) {
      const readingTime = new Date(currentDate);
      readingTime.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
      
      for (const sensor of createdSensors) {
        let value: number;
        let isAnomaly = false;
        
        switch (sensor.parameterType) {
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
          poolId: pool.id,
          sensorId: sensor.id,
          parameterType: sensor.parameterType,
          value: parseFloat(value.toFixed(2)),
          unit: sensor.unit,
          isManual: Math.random() > 0.9,
          isAnomaly,
          notes: isAnomaly ? `数值异常: ${value.toFixed(2)} ${sensor.unit}` : null,
          recordedAt: readingTime,
        });
      }
    }
  }
  
  for (const reading of readings) {
    await prisma.waterReading.create({
      data: reading,
    });
  }

  console.log('创建滤芯数据...');
  
  const filters = [
    {
      name: '主循环沙滤器 #1',
      type: '沙滤器',
      expectedLifeDays: 365,
      currentLifeDays: 280,
      lastReplacementDate: subDays(now, 280),
      healthPercentage: 23.3,
      status: '正常',
    },
    {
      name: '硅藻土过滤器 #2',
      type: '硅藻土',
      expectedLifeDays: 180,
      currentLifeDays: 150,
      lastReplacementDate: subDays(now, 150),
      healthPercentage: 16.7,
      status: '需要关注',
    },
    {
      name: '高精度滤芯过滤器',
      type: '滤芯式',
      expectedLifeDays: 90,
      currentLifeDays: 85,
      lastReplacementDate: subDays(now, 85),
      healthPercentage: 5.6,
      status: '即将到期',
    },
  ];
  
  const createdFilters = [];
  for (const filter of filters) {
    const created = await prisma.filter.create({
      data: {
        ...filter,
        poolId: pool.id,
        estimatedReplaceDate: addDays(filter.lastReplacementDate, filter.expectedLifeDays),
      },
    });
    createdFilters.push(created);
  }

  console.log('创建维保计划数据...');
  
  const plans = [
    {
      title: '月度水质检测',
      description: '全面检测泳池水质各项指标',
      type: MaintenanceType.WATER_TEST,
      scheduledDate: addDays(startOfDay(now), 3),
      isRecurring: true,
      recurrencePattern: '每月',
    },
    {
      title: '滤芯过滤器更换',
      description: '高精度滤芯过滤器已达到85%寿命，需要更换',
      type: MaintenanceType.FILTER_REPLACEMENT,
      scheduledDate: addDays(startOfDay(now), 5),
      isRecurring: false,
    },
    {
      title: '沙滤器反冲洗',
      description: '定期对沙滤器进行反冲洗维护',
      type: MaintenanceType.FILTER_CLEANING,
      scheduledDate: addDays(startOfDay(now), 10),
      isRecurring: true,
      recurrencePattern: '每周',
    },
    {
      title: '设备巡检',
      description: '检查所有水处理设备运行状态',
      type: MaintenanceType.EQUIPMENT_INSPECTION,
      scheduledDate: addDays(startOfDay(now), 7),
      isRecurring: true,
      recurrencePattern: '每周',
    },
  ];
  
  const createdPlans = [];
  for (const plan of plans) {
    const created = await prisma.maintenancePlan.create({
      data: {
        ...plan,
        poolId: pool.id,
      },
    });
    createdPlans.push(created);
  }

  console.log('创建维保记录数据...');
  
  const records = [
    {
      title: 'pH值调节剂添加',
      type: MaintenanceType.CHEMICAL_ADDITION,
      description: 'pH值偏高，添加盐酸调节至正常范围',
      performedBy: '张技师',
      performedAt: subDays(now, 2),
      notes: '添加5L盐酸，pH值从7.9降至7.4',
      cost: 120,
    },
    {
      title: '沙滤器反冲洗',
      type: MaintenanceType.FILTER_CLEANING,
      description: '沙滤器压力过高，进行反冲洗',
      performedBy: '李技师',
      performedAt: subDays(now, 5),
      notes: '反冲洗15分钟，压力从0.4MPa降至0.2MPa',
      cost: 0,
    },
    {
      title: '水质采样检测',
      type: MaintenanceType.WATER_TEST,
      description: '月度水质采样送第三方检测',
      performedBy: '王工程师',
      performedAt: subDays(now, 28),
      notes: '所有指标均符合国家标准',
      cost: 500,
    },
    {
      title: '余氯补充',
      type: MaintenanceType.CHEMICAL_ADDITION,
      description: '雨天后余氯下降，补充次氯酸钠',
      performedBy: '张技师',
      performedAt: subDays(now, 3),
      notes: '添加10L次氯酸钠，余氯从0.1mg/L恢复至0.4mg/L',
      cost: 80,
    },
  ];
  
  for (let i = 0; i < records.length; i++) {
    await prisma.maintenanceRecord.create({
      data: {
        ...records[i],
        poolId: pool.id,
        filterId: i < 2 ? createdFilters[i % createdFilters.length].id : null,
      },
    });
  }

  console.log('创建告警数据...');
  
  const alerts = [
    {
      title: '高精度滤芯过滤器寿命不足',
      description: '高精度滤芯过滤器剩余寿命仅5.6%，建议尽快更换',
      severity: AlertSeverity.WARNING,
      status: AlertStatus.OPEN,
      relatedFilterId: createdFilters[2].id,
    },
    {
      title: 'pH值异常波动',
      description: '过去24小时pH值出现异常波动，范围: 7.0-8.2',
      severity: AlertSeverity.CRITICAL,
      status: AlertStatus.ACKNOWLEDGED,
      relatedSensorId: createdSensors.find(s => s.parameterType === ParameterType.PH)?.id,
      acknowledgedBy: '张技师',
      acknowledgedAt: subHours(now, 2),
    },
    {
      title: '余氯偏低',
      description: '余氯值连续3小时低于最低阈值0.3mg/L',
      severity: AlertSeverity.WARNING,
      status: AlertStatus.RESOLVED,
      relatedSensorId: createdSensors.find(s => s.parameterType === ParameterType.CHLORINE)?.id,
      acknowledgedBy: '李技师',
      acknowledgedAt: subHours(now, 24),
      resolvedBy: '李技师',
      resolvedAt: subHours(now, 20),
      resolutionNotes: '已添加次氯酸钠，余氯恢复正常',
    },
    {
      title: '硅藻土过滤器寿命预警',
      description: '硅藻土过滤器剩余寿命16.7%，建议近期安排更换',
      severity: AlertSeverity.INFO,
      status: AlertStatus.OPEN,
      relatedFilterId: createdFilters[1].id,
    },
  ];
  
  for (const alert of alerts) {
    await prisma.alert.create({
      data: {
        ...alert,
        poolId: pool.id,
      },
    });
  }

  console.log('数据种子完成！');
  console.log('-------------------');
  console.log(`泳池: ${pool.name}`);
  console.log(`传感器: ${createdSensors.length} 个`);
  console.log(`水质读数: ${readings.length} 条`);
  console.log(`滤芯: ${createdFilters.length} 个`);
  console.log(`维保计划: ${createdPlans.length} 条`);
  console.log(`维保记录: ${records.length} 条`);
  console.log(`告警: ${alerts.length} 条`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
