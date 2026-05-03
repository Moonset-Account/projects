import Dexie, { Table } from 'dexie';
import {
  Crop,
  BoxTemplate,
  ReplacementRule,
  HarvestBatch,
  Member,
  Route,
  Delivery,
  OutOfStockAlert,
} from '../types';

export class FarmCSADatabase extends Dexie {
  crops!: Table<Crop>;
  boxTemplates!: Table<BoxTemplate>;
  replacementRules!: Table<ReplacementRule>;
  harvestBatches!: Table<HarvestBatch>;
  members!: Table<Member>;
  routes!: Table<Route>;
  deliveries!: Table<Delivery>;
  outOfStockAlerts!: Table<OutOfStockAlert>;

  constructor() {
    super('FarmCSADB');
    this.version(1).stores({
      crops: '++id, name, maturity, harvestBatchId',
      boxTemplates: '++id, name, size',
      replacementRules: '++id, fromCropId, toCropId, priority',
      harvestBatches: '++id, weekNumber, year, status',
      members: '++id, name, phone, routeId, subscriptionStatus',
      routes: '++id, name, color',
      deliveries: '++id, harvestBatchId, memberId, routeId, status',
      outOfStockAlerts: '++id, cropId, harvestBatchId, status',
    });
  }
}

export const db = new FarmCSADatabase();

export async function initializeSampleData(): Promise<void> {
  const cropsCount = await db.crops.count();
  if (cropsCount > 0) {
    return;
  }

  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const crops: Crop[] = [
    { name: '番茄', variety: '千禧果', maturity: 'ready', estimatedYield: 50, actualYield: 45, unit: 'kg' },
    { name: '黄瓜', variety: '旱黄瓜', maturity: 'ready', estimatedYield: 40, actualYield: 38, unit: 'kg' },
    { name: '生菜', variety: '罗马生菜', maturity: 'ready', estimatedYield: 30, actualYield: 28, unit: 'kg' },
    { name: '胡萝卜', variety: '红胡萝卜', maturity: 'ripening', estimatedYield: 25, actualYield: 0, unit: 'kg' },
    { name: '菠菜', variety: '大叶菠菜', maturity: 'ready', estimatedYield: 20, actualYield: 18, unit: 'kg' },
    { name: '西兰花', variety: '绿花菜', maturity: 'ready', estimatedYield: 15, actualYield: 12, unit: 'kg' },
    { name: '茄子', variety: '紫长茄', maturity: 'ripening', estimatedYield: 18, actualYield: 0, unit: 'kg' },
    { name: '青椒', variety: '甜椒', maturity: 'ready', estimatedYield: 22, actualYield: 20, unit: 'kg' },
  ];

  const cropIds = await db.crops.bulkPut(crops);

  const boxTemplates: BoxTemplate[] = [
    {
      name: '基础蔬菜箱',
      size: 'small',
      description: '适合1-2人家庭的基础蔬菜配置',
      price: 98,
      defaultItems: [
        { cropId: cropIds[0], cropName: '番茄', quantity: 1.5, unit: 'kg' },
        { cropId: cropIds[1], cropName: '黄瓜', quantity: 1, unit: 'kg' },
        { cropId: cropIds[2], cropName: '生菜', quantity: 0.5, unit: 'kg' },
        { cropId: cropIds[4], cropName: '菠菜', quantity: 0.5, unit: 'kg' },
      ],
    },
    {
      name: '家庭蔬菜箱',
      size: 'medium',
      description: '适合3-4人家庭的丰富蔬菜配置',
      price: 168,
      defaultItems: [
        { cropId: cropIds[0], cropName: '番茄', quantity: 2, unit: 'kg' },
        { cropId: cropIds[1], cropName: '黄瓜', quantity: 1.5, unit: 'kg' },
        { cropId: cropIds[2], cropName: '生菜', quantity: 1, unit: 'kg' },
        { cropId: cropIds[4], cropName: '菠菜', quantity: 0.8, unit: 'kg' },
        { cropId: cropIds[5], cropName: '西兰花', quantity: 1, unit: 'kg' },
        { cropId: cropIds[7], cropName: '青椒', quantity: 0.5, unit: 'kg' },
      ],
    },
    {
      name: '豪华蔬菜箱',
      size: 'large',
      description: '适合5-6人家庭的精选蔬菜配置',
      price: 268,
      defaultItems: [
        { cropId: cropIds[0], cropName: '番茄', quantity: 3, unit: 'kg' },
        { cropId: cropIds[1], cropName: '黄瓜', quantity: 2, unit: 'kg' },
        { cropId: cropIds[2], cropName: '生菜', quantity: 1.5, unit: 'kg' },
        { cropId: cropIds[4], cropName: '菠菜', quantity: 1, unit: 'kg' },
        { cropId: cropIds[5], cropName: '西兰花', quantity: 2, unit: 'kg' },
        { cropId: cropIds[7], cropName: '青椒', quantity: 1, unit: 'kg' },
      ],
    },
  ];

  const templateIds = await db.boxTemplates.bulkPut(boxTemplates);

  const replacementRules: ReplacementRule[] = [
    {
      fromCropId: cropIds[3],
      toCropId: cropIds[0],
      priority: 1,
      reason: '胡萝卜未成熟，可用番茄替代',
      effectiveFrom: new Date(weekStart.getTime() - 7 * 24 * 60 * 60 * 1000),
      effectiveTo: new Date(weekEnd.getTime() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      fromCropId: cropIds[6],
      toCropId: cropIds[7],
      priority: 1,
      reason: '茄子未成熟，可用青椒替代',
      effectiveFrom: new Date(weekStart.getTime() - 7 * 24 * 60 * 60 * 1000),
      effectiveTo: new Date(weekEnd.getTime() + 7 * 24 * 60 * 60 * 1000),
    },
  ];

  await db.replacementRules.bulkPut(replacementRules);

  const harvestBatch: HarvestBatch = {
    weekNumber: getWeekNumber(today),
    year: today.getFullYear(),
    startDate: weekStart,
    endDate: weekEnd,
    status: 'harvesting',
    totalBoxes: 15,
    packedBoxes: 8,
    notes: '本周注意番茄和黄瓜的成熟度监控',
  };

  const batchId = await db.harvestBatches.put(harvestBatch);

  const routes: Route[] = [
    { name: '东线', description: '东部城区配送路线', color: '#4CAF50', driverName: '张师傅', estimatedDeliveryTime: '上午 8:00-12:00' },
    { name: '西线', description: '西部城区配送路线', color: '#2196F3', driverName: '李师傅', estimatedDeliveryTime: '上午 9:00-13:00' },
    { name: '南线', description: '南部城区配送路线', color: '#FF9800', driverName: '王师傅', estimatedDeliveryTime: '下午 14:00-18:00' },
  ];

  const routeIds = await db.routes.bulkPut(routes);

  const members: Member[] = [
    { name: '陈小明', phone: '13800138001', address: '北京市朝阳区建国路88号', boxTemplateId: templateIds[0], routeId: routeIds[0], subscriptionStatus: 'active', notes: '喜欢新鲜蔬菜，注意配送时间' },
    { name: '李小红', phone: '13800138002', address: '北京市海淀区中关村大街1号', boxTemplateId: templateIds[1], routeId: routeIds[1], subscriptionStatus: 'active' },
    { name: '王大伟', phone: '13800138003', address: '北京市丰台区南三环西路16号', boxTemplateId: templateIds[2], routeId: routeIds[2], subscriptionStatus: 'active' },
    { name: '赵美丽', phone: '13800138004', address: '北京市东城区东长安街1号', boxTemplateId: templateIds[0], routeId: routeIds[0], subscriptionStatus: 'active' },
    { name: '刘强', phone: '13800138005', address: '北京市西城区西单北大街1号', boxTemplateId: templateIds[1], routeId: routeIds[1], subscriptionStatus: 'paused' },
    { name: '周杰', phone: '13800138006', address: '北京市朝阳区建国路99号', boxTemplateId: templateIds[2], routeId: routeIds[0], subscriptionStatus: 'active' },
    { name: '吴芳', phone: '13800138007', address: '北京市海淀区中关村大街2号', boxTemplateId: templateIds[0], routeId: routeIds[1], subscriptionStatus: 'active' },
    { name: '郑强', phone: '13800138008', address: '北京市丰台区南三环西路17号', boxTemplateId: templateIds[1], routeId: routeIds[2], subscriptionStatus: 'active' },
    { name: '孙丽', phone: '13800138009', address: '北京市东城区东长安街2号', boxTemplateId: templateIds[0], routeId: routeIds[0], subscriptionStatus: 'active' },
    { name: '钱伟', phone: '13800138010', address: '北京市西城区西单北大街2号', boxTemplateId: templateIds[1], routeId: routeIds[1], subscriptionStatus: 'active' },
    { name: '冯娟', phone: '13800138011', address: '北京市朝阳区建国路100号', boxTemplateId: templateIds[2], routeId: routeIds[0], subscriptionStatus: 'active' },
    { name: '陈涛', phone: '13800138012', address: '北京市海淀区中关村大街3号', boxTemplateId: templateIds[0], routeId: routeIds[1], subscriptionStatus: 'active' },
    { name: '韩梅', phone: '13800138013', address: '北京市丰台区南三环西路18号', boxTemplateId: templateIds[1], routeId: routeIds[2], subscriptionStatus: 'active' },
    { name: '唐磊', phone: '13800138014', address: '北京市东城区东长安街3号', boxTemplateId: templateIds[0], routeId: routeIds[0], subscriptionStatus: 'active' },
    { name: '宋琳', phone: '13800138015', address: '北京市西城区西单北大街3号', boxTemplateId: templateIds[1], routeId: routeIds[1], subscriptionStatus: 'active' },
  ];

  const memberIds = await db.members.bulkPut(members);

  const deliveries: Delivery[] = [];
  const feedbackTags = ['新鲜', '包装好', '配送准时', '品种丰富', '性价比高', '蔬菜质量好', '配送员态度好', '需要更多绿叶菜'];

  for (let i = 0; i < memberIds.length; i++) {
    const member = members[i];
    const memberId = memberIds[i];
    const template = boxTemplates.find(t => t.id === templateIds.indexOf(t.id) + 1 === member.boxTemplateId) || boxTemplates[0];

    const delivery: Delivery = {
      harvestBatchId: batchId,
      memberId: memberId,
      routeId: member.routeId!,
      boxTemplateId: member.boxTemplateId,
      actualItems: [...template.defaultItems],
      substitutedItems: [],
      status: i < 5 ? 'delivered' : i < 8 ? 'out_for_delivery' : 'pending',
      deliveryTime: i < 5 ? new Date(today.getTime() - (5 - i) * 30 * 60 * 1000) : undefined,
      feedback: i < 3 ? {
        satisfaction: i === 0 ? 5 : i === 1 ? 4 : 5,
        tags: i === 0 ? ['新鲜', '包装好', '配送准时'] : i === 1 ? ['品种丰富', '蔬菜质量好'] : ['新鲜', '配送员态度好'],
        comments: i === 0 ? '蔬菜非常新鲜，包装也很好，下次还会订购！' : undefined,
        submittedAt: new Date(today.getTime() - (3 - i) * 60 * 60 * 1000),
      } : undefined,
    };

    deliveries.push(delivery);
  }

  await db.deliveries.bulkPut(deliveries);

  const outOfStockAlerts: OutOfStockAlert[] = [
    {
      cropId: cropIds[5],
      cropName: '西兰花',
      requiredQuantity: 15,
      availableQuantity: 12,
      unit: 'kg',
      harvestBatchId: batchId,
      status: 'active',
      createdAt: new Date(today.getTime() - 24 * 60 * 60 * 1000),
    },
  ];

  await db.outOfStockAlerts.bulkPut(outOfStockAlerts);
}

function getWeekNumber(d: Date): number {
  const firstDayOfYear = new Date(d.getFullYear(), 0, 1);
  const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}
