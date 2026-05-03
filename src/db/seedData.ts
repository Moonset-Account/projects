import { addDays, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay } from 'date-fns';
import { FlowerSubscriptionDB } from './index';
import type {
  Customer,
  SubscriptionPlan,
  CustomerSubscription,
  Address,
  PauseRecord,
  Anniversary,
  DeliveryCalendar,
  FlowerMaterial,
  PurchaseBatch,
  WastageRecord,
  PurchaseSuggestion,
  RouteGroup,
} from './types';

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

function generateSampleCustomers(): Omit<Customer, 'id'>[] {
  return [
    { name: '张女士', phone: '13800138001', email: 'zhang@example.com', createdAt: addDays(today, -90), updatedAt: addDays(today, -10) },
    { name: '李先生', phone: '13800138002', email: 'li@example.com', createdAt: addDays(today, -60), updatedAt: addDays(today, -5) },
    { name: '王小姐', phone: '13800138003', email: 'wang@example.com', createdAt: addDays(today, -120), updatedAt: addDays(today, -15) },
    { name: '刘先生', phone: '13800138004', email: 'liu@example.com', createdAt: addDays(today, -30), updatedAt: addDays(today, -2) },
    { name: '陈女士', phone: '13800138005', email: 'chen@example.com', createdAt: addDays(today, -180), updatedAt: addDays(today, -20) },
  ];
}

function generateSamplePlans(): Omit<SubscriptionPlan, 'id'>[] {
  return [
    {
      name: '经典周花',
      description: '每周一束精选时令鲜花，搭配精致花器',
      price: 99,
      frequency: 'weekly',
      durationDays: 7,
      flowerCount: 15,
      features: ['时令鲜花精选', '免费配送', '专业花艺搭配', '养护小贴士'],
      isActive: true,
      createdAt: addDays(today, -365),
      updatedAt: addDays(today, -30),
    },
    {
      name: '尊享双周',
      description: '每两周一束高端花材，彰显品味生活',
      price: 199,
      frequency: 'biweekly',
      durationDays: 14,
      flowerCount: 25,
      features: ['进口花材精选', '精致包装', '优先配送', '专属客服', '贺卡定制'],
      isActive: true,
      createdAt: addDays(today, -365),
      updatedAt: addDays(today, -30),
    },
    {
      name: '轻奢月度',
      description: '每月一束奢华花束，为生活添彩',
      price: 399,
      frequency: 'monthly',
      durationDays: 30,
      flowerCount: 35,
      features: ['高端稀缺花材', '大师级花艺设计', 'VIP配送服务', '花器赠送', '养护指导', '专属定制'],
      isActive: true,
      createdAt: addDays(today, -365),
      updatedAt: addDays(today, -30),
    },
    {
      name: '体验装',
      description: '首次体验专属优惠，感受鲜花魅力',
      price: 49,
      frequency: 'weekly',
      durationDays: 7,
      flowerCount: 10,
      features: ['精选体验花束', '首次配送优惠', '精美包装'],
      isActive: false,
      createdAt: addDays(today, -200),
      updatedAt: addDays(today, -100),
    },
  ];
}

function generateSampleRouteGroups(): Omit<RouteGroup, 'id'>[] {
  return [
    { name: '城东线', description: '覆盖城东及周边区域', color: '#3B82F6', order: 1, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '城西线', description: '覆盖城西及周边区域', color: '#10B981', order: 2, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '城中线', description: '覆盖市中心繁华区域', color: '#F59E0B', order: 3, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '远郊线', description: '覆盖远郊及周边乡镇', color: '#EF4444', order: 4, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
  ];
}

function generateSampleAddresses(customerIds: number[]): Omit<Address, 'id'>[] {
  return [
    { customerId: customerIds[0], label: '家', recipientName: '张女士', recipientPhone: '13800138001', province: '广东省', city: '广州市', district: '天河区', detail: '天河路385号 天河花园 A座 1201室', isDefault: true, routeGroup: '城中线', createdAt: addDays(today, -90), updatedAt: addDays(today, -10) },
    { customerId: customerIds[0], label: '公司', recipientName: '张女士', recipientPhone: '13800138001', province: '广东省', city: '广州市', district: '天河区', detail: '珠江新城 国际金融中心 32层', isDefault: false, routeGroup: '城中线', createdAt: addDays(today, -80), updatedAt: addDays(today, -5) },
    { customerId: customerIds[1], label: '家', recipientName: '李先生', recipientPhone: '13800138002', province: '广东省', city: '广州市', district: '越秀区', detail: '东风中路 越秀花园 B座 803室', isDefault: true, routeGroup: '城中线', createdAt: addDays(today, -60), updatedAt: addDays(today, -5) },
    { customerId: customerIds[2], label: '家', recipientName: '王小姐', recipientPhone: '13800138003', province: '广东省', city: '广州市', district: '海珠区', detail: '新港中路 海珠花园 C座 1506室', isDefault: true, routeGroup: '城东线', createdAt: addDays(today, -120), updatedAt: addDays(today, -15) },
    { customerId: customerIds[3], label: '家', recipientName: '刘先生', recipientPhone: '13800138004', province: '广东省', city: '广州市', district: '白云区', detail: '机场路 白云花园 D座 2208室', isDefault: true, routeGroup: '城西线', createdAt: addDays(today, -30), updatedAt: addDays(today, -2) },
    { customerId: customerIds[4], label: '家', recipientName: '陈女士', recipientPhone: '13800138005', province: '广东省', city: '广州市', district: '番禺区', detail: '迎宾路 番禺花园 E座 502室', isDefault: true, routeGroup: '远郊线', createdAt: addDays(today, -180), updatedAt: addDays(today, -20) },
  ];
}

function generateSampleSubscriptions(
  customerIds: number[],
  planIds: number[],
  addressIds: number[]
): Omit<CustomerSubscription, 'id'>[] {
  return [
    {
      customerId: customerIds[0],
      planId: planIds[0],
      addressId: addressIds[0],
      startDate: addDays(today, -60),
      status: 'active',
      nextDeliveryDate: addDays(today, 3),
      deliveryDay: 3,
      createdAt: addDays(today, -60),
      updatedAt: addDays(today, -10),
    },
    {
      customerId: customerIds[1],
      planId: planIds[1],
      addressId: addressIds[2],
      startDate: addDays(today, -45),
      status: 'paused',
      nextDeliveryDate: addDays(today, 10),
      deliveryDay: 5,
      createdAt: addDays(today, -45),
      updatedAt: addDays(today, -5),
    },
    {
      customerId: customerIds[2],
      planId: planIds[0],
      addressId: addressIds[3],
      startDate: addDays(today, -90),
      status: 'active',
      nextDeliveryDate: addDays(today, 5),
      deliveryDay: 2,
      createdAt: addDays(today, -90),
      updatedAt: addDays(today, -15),
    },
    {
      customerId: customerIds[3],
      planId: planIds[2],
      addressId: addressIds[4],
      startDate: addDays(today, -20),
      status: 'active',
      nextDeliveryDate: addDays(today, 15),
      deliveryDay: 1,
      createdAt: addDays(today, -20),
      updatedAt: addDays(today, -2),
    },
    {
      customerId: customerIds[4],
      planId: planIds[1],
      addressId: addressIds[5],
      startDate: addDays(today, -150),
      endDate: addDays(today, -30),
      status: 'completed',
      nextDeliveryDate: addDays(today, -30),
      deliveryDay: 4,
      createdAt: addDays(today, -150),
      updatedAt: addDays(today, -30),
    },
  ];
}

function generateSamplePauseRecords(subscriptionIds: number[]): Omit<PauseRecord, 'id'>[] {
  return [
    {
      subscriptionId: subscriptionIds[1],
      startDate: addDays(today, -10),
      reason: '外出旅游，无人签收',
      isActive: true,
      createdAt: addDays(today, -10),
    },
  ];
}

function generateSampleAnniversaries(customerIds: number[]): Omit<Anniversary, 'id'>[] {
  return [
    {
      customerId: customerIds[0],
      title: '结婚纪念日',
      date: new Date(today.getFullYear(), 9, 15),
      reminderDaysBefore: 3,
      isActive: true,
      notes: '喜欢玫瑰，红色系',
      createdAt: addDays(today, -90),
      updatedAt: addDays(today, -10),
    },
    {
      customerId: customerIds[1],
      title: '母亲生日',
      date: new Date(today.getFullYear(), 5, 20),
      reminderDaysBefore: 7,
      isActive: true,
      notes: '喜欢康乃馨和百合',
      createdAt: addDays(today, -60),
      updatedAt: addDays(today, -5),
    },
    {
      customerId: customerIds[2],
      title: '公司开业纪念日',
      date: new Date(today.getFullYear(), 2, 8),
      reminderDaysBefore: 5,
      isActive: false,
      notes: '已过，明年继续',
      createdAt: addDays(today, -120),
      updatedAt: addDays(today, -60),
    },
  ];
}

function generateSampleDeliveryCalendars(
  subscriptionIds: number[],
  customerIds: number[],
  addressIds: number[],
  _routeGroups: string[]
): Omit<DeliveryCalendar, 'id'>[] {
  const calendars: Omit<DeliveryCalendar, 'id'>[] = [];
  
  const pastMonthStart = startOfMonth(addMonths(today, -1));
  const pastMonthEnd = endOfMonth(addMonths(today, 0));
  const days = eachDayOfInterval({ start: pastMonthStart, end: pastMonthEnd });
  
  const deliveryPatterns = [
    { subscriptionId: subscriptionIds[0], customerId: customerIds[0], addressId: addressIds[0], routeGroup: '城中线', deliveryDay: 3 },
    { subscriptionId: subscriptionIds[1], customerId: customerIds[1], addressId: addressIds[2], routeGroup: '城中线', deliveryDay: 5 },
    { subscriptionId: subscriptionIds[2], customerId: customerIds[2], addressId: addressIds[3], routeGroup: '城东线', deliveryDay: 2 },
    { subscriptionId: subscriptionIds[3], customerId: customerIds[3], addressId: addressIds[4], routeGroup: '城西线', deliveryDay: 1 },
  ];
  
  days.forEach(day => {
    deliveryPatterns.forEach((pattern, _idx) => {
      const dayOfWeek = getDay(day);
      if (dayOfWeek === pattern.deliveryDay) {
        const isPast = day < today;
        const isToday = isSameDay(day, today);
        
        let status: 'scheduled' | 'in_transit' | 'delivered' | 'cancelled';
        if (isPast) {
          status = Math.random() > 0.05 ? 'delivered' : 'cancelled';
        } else if (isToday) {
          status = 'in_transit';
        } else {
          status = 'scheduled';
        }
        
        calendars.push({
          date: day,
          subscriptionId: pattern.subscriptionId,
          customerId: pattern.customerId,
          addressId: pattern.addressId,
          status,
          deliveredAt: status === 'delivered' ? addDays(day, Math.floor(Math.random() * 2)) : undefined,
          notes: status === 'cancelled' ? '客户临时取消' : undefined,
          routeGroup: pattern.routeGroup,
          createdAt: addDays(day, -7),
          updatedAt: isPast ? day : today,
        });
      }
    });
  });
  
  return calendars;
}

function generateSampleFlowerMaterials(): Omit<FlowerMaterial, 'id'>[] {
  return [
    { name: '玫瑰', category: '切花', unit: '枝', shelfLifeDays: 7, warningDays: 2, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '百合', category: '切花', unit: '枝', shelfLifeDays: 10, warningDays: 3, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '康乃馨', category: '切花', unit: '枝', shelfLifeDays: 14, warningDays: 4, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '向日葵', category: '切花', unit: '枝', shelfLifeDays: 8, warningDays: 2, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '满天星', category: '配花', unit: '扎', shelfLifeDays: 10, warningDays: 3, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '尤加利叶', category: '配叶', unit: '扎', shelfLifeDays: 14, warningDays: 4, createdAt: addDays(today, -365), updatedAt: addDays(today, -30) },
    { name: '洋桔梗', category: '切花', unit: '枝', shelfLifeDays: 8, warningDays: 2, createdAt: addDays(today, -200), updatedAt: addDays(today, -100) },
    { name: '绣球花', category: '切花', unit: '枝', shelfLifeDays: 6, warningDays: 2, createdAt: addDays(today, -200), updatedAt: addDays(today, -100) },
  ];
}

function generateSamplePurchaseBatches(materialIds: number[]): Omit<PurchaseBatch, 'id'>[] {
  const batches: Omit<PurchaseBatch, 'id'>[] = [];
  const suppliers = ['广州花卉批发市场', '云南斗南花卉基地', '本地花农合作社', '进口花卉代理商'];
  
  for (let i = 0; i < 20; i++) {
    const materialIdx = i % materialIds.length;
    const materialId = materialIds[materialIdx];
    const purchaseDate = addDays(today, -(i * 3 + Math.floor(Math.random() * 3)));
    const quantity = 50 + Math.floor(Math.random() * 150);
    const unitPrice = 2 + Math.floor(Math.random() * 15);
    const shelfLifeDays = [7, 10, 14, 8, 10, 14, 8, 6][materialIdx] || 7;
    
    let currentStock = Math.floor(quantity * (0.1 + Math.random() * 0.5));
    let status: 'active' | 'partially_used' | 'depleted' | 'expired';
    
    const daysSincePurchase = (today.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSincePurchase > shelfLifeDays) {
      status = Math.random() > 0.5 ? 'expired' : 'depleted';
      currentStock = status === 'depleted' ? 0 : Math.floor(quantity * 0.1);
    } else if (currentStock === 0) {
      status = 'depleted';
    } else if (currentStock < quantity * 0.5) {
      status = 'partially_used';
    } else {
      status = 'active';
    }
    
    batches.push({
      batchNumber: `P${String(purchaseDate.getFullYear()).slice(-2)}${String(purchaseDate.getMonth() + 1).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
      materialId,
      supplier: suppliers[Math.floor(Math.random() * suppliers.length)],
      purchaseDate,
      quantity,
      unitPrice,
      totalPrice: quantity * unitPrice,
      receivedDate: addDays(purchaseDate, 1),
      expiryDate: addDays(purchaseDate, shelfLifeDays),
      warehouseLocation: `A区-${String.fromCharCode(65 + materialIdx)}-${String(materialIdx + 1).padStart(2, '0')}`,
      status,
      currentStock,
      createdAt: purchaseDate,
      updatedAt: addDays(purchaseDate, Math.floor(daysSincePurchase)),
    });
  }
  
  return batches;
}

function generateSampleWastageRecords(
  batchIds: number[],
  _materialIds: number[],
  batches: Omit<PurchaseBatch, 'id'>[]
): Omit<WastageRecord, 'id'>[] {
  const wastages: Omit<WastageRecord, 'id'>[] = [];
  const reasons: { category: 'natural' | 'damage' | 'expired' | 'quality' | 'other'; text: string }[] = [
    { category: 'natural', text: '自然枯萎' },
    { category: 'damage', text: '运输损坏' },
    { category: 'expired', text: '过期损耗' },
    { category: 'quality', text: '品质问题' },
    { category: 'other', text: '其他原因' },
  ];
  
  for (let i = 0; i < 15; i++) {
    const batchIdx = i % batchIds.length;
    const batchId = batchIds[batchIdx];
    const batch = batches[batchIdx];
    const reason = reasons[Math.floor(Math.random() * reasons.length)];
    const quantity = Math.floor(5 + Math.random() * 20);
    const unitCost = batch.unitPrice;
    const wastageDate = addDays(batch.purchaseDate, 3 + Math.floor(Math.random() * 7));
    
    if (wastageDate <= today) {
      wastages.push({
        batchId,
        materialId: batch.materialId,
        quantity,
        wastageDate,
        reason: reason.text,
        reasonCategory: reason.category,
        unitCost,
        totalCost: quantity * unitCost,
        notes: Math.random() > 0.7 ? '例行检查发现' : undefined,
        createdAt: wastageDate,
      });
    }
  }
  
  return wastages;
}

function generateSamplePurchaseSuggestions(materialIds: number[]): Omit<PurchaseSuggestion, 'id'>[] {
  const suggestions: Omit<PurchaseSuggestion, 'id'>[] = [];
  const reasons = [
    '库存不足，低于安全线',
    '即将临期，需补充新鲜花材',
    '近期订单量增加，需备货',
    '节假日临近，提前备货',
  ];
  
  for (let i = 0; i < 6; i++) {
    const materialIdx = i % materialIds.length;
    const materialId = materialIds[materialIdx];
    const urgencyLevels: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];
    
    suggestions.push({
      materialId,
      suggestedQuantity: 50 + Math.floor(Math.random() * 100),
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      urgency: urgencyLevels[i % 3],
      isActioned: i > 3,
      generatedAt: addDays(today, -(i + 1)),
      actionedAt: i > 3 ? addDays(today, -(i + 1 - 1)) : undefined,
    });
  }
  
  return suggestions;
}

export async function seedDatabase(db: FlowerSubscriptionDB): Promise<void> {
  await db.transaction('rw', [
    db.customers,
    db.subscriptionPlans,
    db.routeGroups,
    db.addresses,
    db.customerSubscriptions,
    db.pauseRecords,
    db.anniversaries,
    db.deliveryCalendars,
    db.flowerMaterials,
    db.purchaseBatches,
    db.wastageRecords,
    db.purchaseSuggestions,
  ], async () => {
    const customerIds = await db.customers.bulkAdd(generateSampleCustomers(), { allKeys: true });
    const planIds = await db.subscriptionPlans.bulkAdd(generateSamplePlans(), { allKeys: true });
    await db.routeGroups.bulkAdd(generateSampleRouteGroups());
    const addresses = generateSampleAddresses(customerIds);
    const addressIds = await db.addresses.bulkAdd(addresses, { allKeys: true });
    const subscriptions = generateSampleSubscriptions(customerIds, planIds, addressIds);
    const subscriptionIds = await db.customerSubscriptions.bulkAdd(subscriptions, { allKeys: true });
    await db.pauseRecords.bulkAdd(generateSamplePauseRecords(subscriptionIds));
    await db.anniversaries.bulkAdd(generateSampleAnniversaries(customerIds));
    
    const routeGroupNames = generateSampleRouteGroups().map(g => g.name);
    const deliveryCalendars = generateSampleDeliveryCalendars(
      subscriptionIds,
      customerIds,
      addressIds,
      routeGroupNames
    );
    await db.deliveryCalendars.bulkAdd(deliveryCalendars);
    
    const materials = generateSampleFlowerMaterials();
    const materialIds = await db.flowerMaterials.bulkAdd(materials, { allKeys: true });
    const batches = generateSamplePurchaseBatches(materialIds);
    const batchIds = await db.purchaseBatches.bulkAdd(batches, { allKeys: true });
    const wastages = generateSampleWastageRecords(batchIds, materialIds, batches);
    await db.wastageRecords.bulkAdd(wastages);
    await db.purchaseSuggestions.bulkAdd(generateSamplePurchaseSuggestions(materialIds));
  });
}
