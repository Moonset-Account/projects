import { PrismaClient, ReturnReason, TicketStatus, QualityRating, DispositionType, DefectType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始清除现有数据...');
  
  await prisma.inspection.deleteMany({});
  await prisma.defectMarking.deleteMany({});
  await prisma.imageAnnotation.deleteMany({});
  await prisma.ticketImage.deleteMany({});
  await prisma.statusHistoryEntry.deleteMany({});
  await prisma.ticket.deleteMany({});

  console.log('开始创建示例数据...');

  const imageUrls = [
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=returned%20white%20sneaker%20shoe%20isolated%20on%20white%20background%20product%20photography&image_size=square',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20denim%20jeans%20pants%20clothing%20isolated%20product%20photography&image_size=square',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wireless%20bluetooth%20headphones%20black%20electronic%20product%20photography&image_size=square',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kitchen%20blender%20appliance%20white%20product%20photography&image_size=square',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20mobile%20phone%20screen%20cracked%20damage&image_size=square',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leather%20handbag%20fashion%20accessory%20product%20photography&image_size=square',
  ];

  const tickets = [
    {
      orderNumber: 'ORD-2024-001',
      customerName: '张三',
      customerEmail: 'zhangsan@example.com',
      customerPhone: '13800138001',
      productId: 'PRD-001',
      productName: '经典白色运动鞋',
      productSku: 'SKU-SNEAKER-WHITE-42',
      productImageUrl: imageUrls[0],
      purchasePrice: 299.00,
      returnReason: ReturnReason.QUALITY_ISSUE,
      reasonDetails: '鞋子有轻微划痕，客户要求退货',
      trackingNumber: 'SF123456789012',
      logisticsCompany: '顺丰速运',
      status: TicketStatus.INSPECTION_COMPLETED,
    },
    {
      orderNumber: 'ORD-2024-002',
      customerName: '李四',
      customerEmail: 'lisi@example.com',
      customerPhone: '13800138002',
      productId: 'PRD-002',
      productName: '修身直筒牛仔裤',
      productSku: 'SKU-JEANS-BLUE-32',
      productImageUrl: imageUrls[1],
      purchasePrice: 199.00,
      returnReason: ReturnReason.WRONG_SIZE,
      reasonDetails: '尺码偏大，需要换小一码',
      trackingNumber: 'YT987654321098',
      logisticsCompany: '圆通速递',
      status: TicketStatus.PROCESSED,
    },
    {
      orderNumber: 'ORD-2024-003',
      customerName: '王五',
      customerEmail: 'wangwu@example.com',
      customerPhone: '13800138003',
      productId: 'PRD-003',
      productName: '无线蓝牙耳机',
      productSku: 'SKU-HEADPHONES-BLACK',
      productImageUrl: imageUrls[2],
      purchasePrice: 599.00,
      returnReason: ReturnReason.QUALITY_ISSUE,
      reasonDetails: '左耳没有声音，功能性故障',
      trackingNumber: 'ZT112233445566',
      logisticsCompany: '中通快递',
      status: TicketStatus.UNDER_INSPECTION,
    },
    {
      orderNumber: 'ORD-2024-004',
      customerName: '赵六',
      customerEmail: 'zhaoliu@example.com',
      customerPhone: '13800138004',
      productId: 'PRD-004',
      productName: '多功能厨房料理机',
      productSku: 'SKU-BLENDER-SILVER',
      productImageUrl: imageUrls[3],
      purchasePrice: 899.00,
      returnReason: ReturnReason.DAMAGED_IN_TRANSIT,
      reasonDetails: '收到时包装破损，机器有明显撞击痕迹',
      trackingNumber: 'YTO7788990011',
      logisticsCompany: '京东物流',
      status: TicketStatus.IN_TRANSIT,
    },
    {
      orderNumber: 'ORD-2024-005',
      customerName: '孙七',
      customerEmail: 'sunqi@example.com',
      customerPhone: '13800138005',
      productId: 'PRD-005',
      productName: '高端商务公文包',
      productSku: 'SKU-BAG-LEATHER-BROWN',
      productImageUrl: imageUrls[5],
      purchasePrice: 1299.00,
      returnReason: ReturnReason.CUSTOMER_CHANGED_MIND,
      reasonDetails: '改变主意，不需要了',
      trackingNumber: null,
      logisticsCompany: null,
      status: TicketStatus.AWAITING_RETURN,
    },
    {
      orderNumber: 'ORD-2024-006',
      customerName: '周八',
      customerEmail: 'zhouba@example.com',
      customerPhone: '13800138006',
      productId: 'PRD-006',
      productName: '全面屏智能手机',
      productSku: 'SKU-PHONE-PRO-MAX-BLACK',
      productImageUrl: imageUrls[4],
      purchasePrice: 8999.00,
      returnReason: ReturnReason.NOT_AS_DESCRIBED,
      reasonDetails: '屏幕有明显划痕，与描述不符',
      trackingNumber: 'EMS6677889900',
      logisticsCompany: 'EMS',
      status: TicketStatus.CREATED,
    },
  ];

  const createdTickets = [];
  
  for (const ticketData of tickets) {
    const ticket = await prisma.ticket.create({
      data: {
        ...ticketData,
        statusHistory: {
          create: generateStatusHistory(ticketData.status),
        },
        images: {
          create: [
            {
              url: ticketData.productImageUrl,
              fileName: `product-${ticketData.productSku}-1.jpg`,
            },
          ],
        },
      },
    });
    
    createdTickets.push(ticket);
  }

  console.log('创建了', createdTickets.length, '个工单');

  const inspections = [
    {
      ticketId: createdTickets[0].id,
      qualityRating: QualityRating.FAIR,
      inspectionNotes: '鞋面有轻微划痕，鞋底有使用痕迹',
      inspectorName: '张质检',
      disposition: DispositionType.DISCOUNT,
      dispositionNotes: '可以以8折价格在折扣区销售',
      estimatedValue: 239.00,
      costLoss: 60.00,
      repairCost: 0,
      completedAt: new Date(Date.now() - 86400000),
    },
    {
      ticketId: createdTickets[1].id,
      qualityRating: QualityRating.EXCELLENT,
      inspectionNotes: '几乎全新，未使用，吊牌完整',
      inspectorName: '李质检',
      disposition: DispositionType.RESTOCK,
      dispositionNotes: '可以重新上架销售',
      estimatedValue: 199.00,
      costLoss: 0,
      repairCost: 0,
      completedAt: new Date(Date.now() - 172800000),
    },
  ];

  for (const inspectionData of inspections) {
    await prisma.inspection.create({
      data: inspectionData,
    });
  }

  console.log('创建了', inspections.length, '个质检记录');
  console.log('种子数据创建完成！');
}

function generateStatusHistory(targetStatus: TicketStatus) {
  const statusOrder: TicketStatus[] = [
    TicketStatus.CREATED,
    TicketStatus.AWAITING_RETURN,
    TicketStatus.IN_TRANSIT,
    TicketStatus.DELIVERED_WAREHOUSE,
    TicketStatus.UNDER_INSPECTION,
    TicketStatus.INSPECTION_COMPLETED,
    TicketStatus.PROCESSED,
    TicketStatus.REFUNDED,
  ];
  
  const targetIndex = statusOrder.indexOf(targetStatus);
  const history = [];
  
  for (let i = 0; i <= targetIndex; i++) {
    const status = statusOrder[i];
    
    const notes = getStatusNotes(status);
    const operator = getStatusOperator(status);
    const hoursAgo = (targetIndex - i) * 24 + Math.random() * 12;
    const timestamp = new Date(Date.now() - hoursAgo * 3600000);
    
    history.push({
      status,
      notes,
      operator,
      timestamp,
    });
  }
  
  return history;
}

function getStatusNotes(status: TicketStatus): string | null {
  switch (status) {
    case TicketStatus.CREATED:
      return '客户提交退货申请';
    case TicketStatus.AWAITING_RETURN:
      return '审核通过，等待客户寄回商品';
    case TicketStatus.IN_TRANSIT:
      return '商品已寄出，物流运输中';
    case TicketStatus.DELIVERED_WAREHOUSE:
      return '商品已送达仓库';
    case TicketStatus.UNDER_INSPECTION:
      return '质检中，等待质检人员正在对商品进行检查';
    case TicketStatus.INSPECTION_COMPLETED:
      return '质检完成，等待处置决策中';
    case TicketStatus.PROCESSED:
      return '处理完成';
    default:
      return null;
  }
}

function getStatusOperator(status: TicketStatus): string | null {
  if (status === TicketStatus.CREATED) {
    return '系统自动';
  }
  if (status === TicketStatus.DELIVERED_WAREHOUSE) {
    return '仓库管理员';
  }
  if (status >= TicketStatus.UNDER_INSPECTION && status <= TicketStatus.INSPECTION_COMPLETED) {
    return '质检人员';
  }
  return '客服专员';
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
