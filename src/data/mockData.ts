import { Package, Order, OrderStatus, ProductionPhase, Phase, Deliverable } from '@/types';
import { addDays, addMonths, startOfMonth } from 'date-fns';
import { generateId } from '@/utils';

const today = new Date();
const currentMonthStart = startOfMonth(today);

export const mockPackages: Package[] = [
  {
    id: 'pkg_1',
    name: '基础人像套餐',
    description: '包含 2 小时拍摄，10 张精修照片',
    price: 800,
    createdAt: addDays(today, -30),
    updatedAt: addDays(today, -30),
  },
  {
    id: 'pkg_2',
    name: '高级人像套餐',
    description: '包含 4 小时拍摄，20 张精修照片，服装造型',
    price: 1500,
    createdAt: addDays(today, -30),
    updatedAt: addDays(today, -30),
  },
  {
    id: 'pkg_3',
    name: '婚礼跟拍',
    description: '全天婚礼跟拍，50 张精修照片，视频花絮',
    price: 5000,
    createdAt: addDays(today, -30),
    updatedAt: addDays(today, -30),
  },
  {
    id: 'pkg_4',
    name: '商业产品摄影',
    description: '产品拍摄，背景处理，30 张精修照片',
    price: 2000,
    createdAt: addDays(today, -30),
    updatedAt: addDays(today, -30),
  },
  {
    id: 'pkg_5',
    name: '活动记录',
    description: '活动现场拍摄，40 张精修照片，快速交付',
    price: 1200,
    createdAt: addDays(today, -30),
    updatedAt: addDays(today, -30),
  },
];

const createPhasesForOrder = (orderId: string, currentPhase: ProductionPhase, shootDate: Date): Phase[] => {
  const phaseOrder = [
    ProductionPhase.BOOKED,
    ProductionPhase.PRE_PRODUCTION,
    ProductionPhase.SHOOT_DAY,
    ProductionPhase.POST_PRODUCTION,
    ProductionPhase.REVIEW,
    ProductionPhase.DELIVERY,
    ProductionPhase.COMPLETED,
  ];

  const currentIndex = phaseOrder.indexOf(currentPhase);

  return phaseOrder.map((phaseName, index) => {
    let isActive = false;
    let startedAt: Date | undefined;
    let completedAt: Date | undefined;

    if (index < currentIndex) {
      completedAt = addDays(shootDate, index * 2);
      startedAt = addDays(completedAt, -1);
    } else if (index === currentIndex) {
      isActive = true;
      startedAt = addDays(shootDate, index * 2);
    }

    return {
      id: `phase_${orderId}_${index}`,
      name: phaseName,
      orderId,
      isActive,
      startedAt,
      completedAt,
      createdAt: addDays(shootDate, -7),
      updatedAt: addDays(shootDate, index * 2),
    };
  });
};

export const mockOrders: Order[] = [
  {
    id: 'order_1',
    clientName: '张明',
    clientPhone: '13800138001',
    clientEmail: 'zhangming@example.com',
    shootDate: addDays(currentMonthStart, 5),
    shootLocation: '北京 798 艺术区',
    packageId: 'pkg_1',
    depositAmount: 400,
    depositPaid: true,
    contractFileName: '张明人像摄影合同.pdf',
    notes: '客户希望拍摄文艺风格的个人写真，准备了 3 套服装',
    status: OrderStatus.IN_PRODUCTION,
    currentPhase: ProductionPhase.POST_PRODUCTION,
    progressPercent: 60,
    totalPaid: 400,
    createdAt: addDays(currentMonthStart, -7),
    updatedAt: addDays(currentMonthStart, 5),
    package: mockPackages[0],
  },
  {
    id: 'order_2',
    clientName: '李华 & 王芳',
    clientPhone: '13900139002',
    clientEmail: 'lihua@example.com',
    shootDate: addDays(currentMonthStart, 12),
    shootLocation: '三亚海棠湾',
    packageId: 'pkg_3',
    depositAmount: 2500,
    depositPaid: true,
    contractFileName: '李华婚礼摄影合同.pdf',
    notes: '婚礼日期在 6 月份，需要提前沟通拍摄流程',
    status: OrderStatus.CONFIRMED,
    currentPhase: ProductionPhase.PRE_PRODUCTION,
    progressPercent: 15,
    totalPaid: 2500,
    createdAt: addDays(currentMonthStart, -14),
    updatedAt: addDays(currentMonthStart, -3),
    package: mockPackages[2],
  },
  {
    id: 'order_3',
    clientName: '陈静',
    clientPhone: '13700137003',
    clientEmail: 'chenjing@example.com',
    shootDate: addDays(currentMonthStart, -3),
    shootLocation: '上海外滩',
    packageId: 'pkg_2',
    depositAmount: 750,
    depositPaid: true,
    contractFileName: '陈静高级人像合同.pdf',
    notes: '客户要求黑白风格照片，需要特殊后期处理',
    status: OrderStatus.DELIVERED,
    currentPhase: ProductionPhase.DELIVERY,
    progressPercent: 90,
    deliveryUrl: 'https://example.com/deliveries/chenjing',
    clientConfirmed: false,
    totalPaid: 750,
    paymentDueDate: addDays(today, 7),
    createdAt: addDays(currentMonthStart, -17),
    updatedAt: addDays(currentMonthStart, -1),
    package: mockPackages[1],
  },
  {
    id: 'order_4',
    clientName: '创新科技公司',
    clientPhone: '13600136004',
    clientEmail: 'marketing@innovtech.com',
    shootDate: addDays(currentMonthStart, 20),
    shootLocation: '公司摄影棚',
    packageId: 'pkg_4',
    depositAmount: 1000,
    depositPaid: false,
    contractFileName: undefined,
    notes: '新产品发布，需要拍摄 50 件产品，背景要求白色',
    status: OrderStatus.PENDING,
    currentPhase: ProductionPhase.BOOKED,
    progressPercent: 0,
    totalPaid: 0,
    createdAt: addDays(currentMonthStart, -2),
    updatedAt: addDays(currentMonthStart, -2),
    package: mockPackages[3],
  },
  {
    id: 'order_5',
    clientName: '王强',
    clientPhone: '13500135005',
    clientEmail: 'wangqiang@example.com',
    shootDate: addDays(currentMonthStart, -10),
    shootLocation: '广州白云山',
    packageId: 'pkg_1',
    depositAmount: 400,
    depositPaid: true,
    contractFileName: '王强人像素材合同.pdf',
    notes: '已完成拍摄和后期，客户已确认收货',
    status: OrderStatus.COMPLETED,
    currentPhase: ProductionPhase.COMPLETED,
    progressPercent: 100,
    deliveryUrl: 'https://example.com/deliveries/wangqiang',
    clientConfirmed: true,
    totalPaid: 800,
    createdAt: addDays(currentMonthStart, -24),
    updatedAt: addDays(currentMonthStart, -5),
    package: mockPackages[0],
  },
  {
    id: 'order_6',
    clientName: '赵雪',
    clientPhone: '13400134006',
    clientEmail: 'zhaoxue@example.com',
    shootDate: addDays(addMonths(currentMonthStart, 1), 8),
    shootLocation: '杭州西湖',
    packageId: 'pkg_5',
    depositAmount: 600,
    depositPaid: true,
    contractFileName: '赵雪活动记录合同.pdf',
    notes: '公司周年庆活动，需要拍摄现场氛围和嘉宾',
    status: OrderStatus.CONFIRMED,
    currentPhase: ProductionPhase.PRE_PRODUCTION,
    progressPercent: 10,
    totalPaid: 600,
    createdAt: addDays(currentMonthStart, -5),
    updatedAt: addDays(currentMonthStart, -1),
    package: mockPackages[4],
  },
];

// 为每个订单添加 phases
mockOrders.forEach((order) => {
  order.phases = createPhasesForOrder(order.id, order.currentPhase, order.shootDate);
  
  // 为已交付的订单添加交付物
  if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.COMPLETED) {
    order.deliverables = [
      {
        id: `deliv_${order.id}_1`,
        name: '精修照片集',
        orderId: order.id,
        url: order.deliveryUrl,
        description: '包含所有精修照片的压缩包',
        isDelivered: true,
        deliveredAt: order.status === OrderStatus.COMPLETED ? addDays(order.shootDate, 14) : undefined,
        clientReviewed: order.clientConfirmed,
        createdAt: addDays(order.shootDate, 12),
        updatedAt: order.status === OrderStatus.COMPLETED ? addDays(order.shootDate, 14) : addDays(order.shootDate, 12),
      },
      {
        id: `deliv_${order.id}_2`,
        name: '原片素材',
        orderId: order.id,
        url: order.deliveryUrl ? `${order.deliveryUrl}/raw` : undefined,
        description: '所有拍摄的原始照片',
        isDelivered: order.status === OrderStatus.COMPLETED,
        deliveredAt: order.status === OrderStatus.COMPLETED ? addDays(order.shootDate, 14) : undefined,
        clientReviewed: order.clientConfirmed,
        createdAt: addDays(order.shootDate, 12),
        updatedAt: order.status === OrderStatus.COMPLETED ? addDays(order.shootDate, 14) : addDays(order.shootDate, 12),
      },
    ];
  }
});

export { createPhasesForOrder };
