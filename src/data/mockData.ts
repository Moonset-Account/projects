import { LawCase, Printer, PrintJob, Logistics, ImportBatch, CaseStatus, PrintJobStatus, PrinterStatus } from '~/types';
import { generateId } from '~/utils';

const now = new Date();

export const mockCases: LawCase[] = [
  {
    id: generateId(),
    caseNumber: 'FX2024001',
    debtorName: '张三',
    debtorIdCard: '110101199001011234',
    debtorPhone: '13800138001',
    debtorAddress: '北京市朝阳区建国路88号',
    loanAmount: 150000,
    overdueAmount: 52500,
    overdueDays: 185,
    interestRate: 0.12,
    loanDate: '2023-05-15',
    caseStatus: 'PRINTED',
    createdAt: new Date(now.getTime() - 86400000 * 7).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
  },
  {
    id: generateId(),
    caseNumber: 'FX2024002',
    debtorName: '李四',
    debtorIdCard: '310101198505052345',
    debtorPhone: '13900139002',
    debtorAddress: '上海市浦东新区陆家嘴金融中心B座',
    loanAmount: 250000,
    overdueAmount: 87500,
    overdueDays: 240,
    interestRate: 0.15,
    loanDate: '2023-03-20',
    caseStatus: 'SHIPPED',
    createdAt: new Date(now.getTime() - 86400000 * 10).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
  },
  {
    id: generateId(),
    caseNumber: 'FX2024003',
    debtorName: '王五',
    debtorIdCard: '440101199212123456',
    debtorPhone: '13700137003',
    debtorAddress: '广州市天河区珠江新城',
    loanAmount: 80000,
    overdueAmount: 28000,
    overdueDays: 120,
    interestRate: 0.10,
    loanDate: '2023-07-10',
    caseStatus: 'VALIDATED',
    createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
  },
  {
    id: generateId(),
    caseNumber: 'FX2024004',
    debtorName: '赵六',
    debtorIdCard: '330101198808084567',
    debtorPhone: '13600136004',
    debtorAddress: '杭州市西湖区文三路',
    loanAmount: 300000,
    overdueAmount: 105000,
    overdueDays: 300,
    interestRate: 0.18,
    loanDate: '2023-01-15',
    caseStatus: 'ERROR',
    validationErrors: [
      { field: 'debtorAddress', message: '地址信息不完整' },
    ],
    createdAt: new Date(now.getTime() - 86400000 * 15).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
  },
  {
    id: generateId(),
    caseNumber: 'FX2024005',
    debtorName: '孙七',
    debtorIdCard: '510101199505055678',
    debtorPhone: '13500135005',
    debtorAddress: '成都市武侯区天府大道',
    loanAmount: 120000,
    overdueAmount: 42000,
    overdueDays: 90,
    interestRate: 0.12,
    loanDate: '2023-08-20',
    caseStatus: 'PENDING',
    createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
  },
];

export const mockPrinters: Printer[] = [
  {
    id: generateId(),
    name: 'HP LaserJet Pro M404dn - 一楼',
    model: 'HP LaserJet Pro M404dn',
    ipAddress: '192.168.1.101',
    status: 'ONLINE',
    paperCapacity: 500,
    paperRemaining: 420,
    lastPrintTime: new Date(now.getTime() - 3600000).toISOString(),
    createdAt: new Date(now.getTime() - 86400000 * 30).toISOString(),
    updatedAt: new Date(now.getTime() - 3600000).toISOString(),
  },
  {
    id: generateId(),
    name: 'Canon imageCLASS - 二楼',
    model: 'Canon imageCLASS D1620',
    ipAddress: '192.168.1.102',
    status: 'BUSY',
    paperCapacity: 500,
    paperRemaining: 150,
    lastPrintTime: new Date(now.getTime() - 600000).toISOString(),
    createdAt: new Date(now.getTime() - 86400000 * 25).toISOString(),
    updatedAt: new Date(now.getTime() - 600000).toISOString(),
  },
  {
    id: generateId(),
    name: 'Epson WorkForce - 三楼',
    model: 'Epson WorkForce Pro WF-7840',
    ipAddress: '192.168.1.103',
    status: 'ERROR',
    paperCapacity: 500,
    paperRemaining: 0,
    errorMessage: '缺纸 - 需要添加A4纸张',
    lastPrintTime: new Date(now.getTime() - 86400000 * 2).toISOString(),
    createdAt: new Date(now.getTime() - 86400000 * 20).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
  },
  {
    id: generateId(),
    name: 'Xerox VersaLink - 备用',
    model: 'Xerox VersaLink C505',
    ipAddress: '192.168.1.104',
    status: 'OFFLINE',
    paperCapacity: 500,
    paperRemaining: 500,
    createdAt: new Date(now.getTime() - 86400000 * 15).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
  },
];

export const mockPrintJobs: PrintJob[] = [
  {
    id: generateId(),
    batchName: '法务函批次-20240501-001',
    totalPages: 150,
    printedPages: 150,
    status: 'COMPLETED',
    createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
    retryCount: 0,
  },
  {
    id: generateId(),
    batchName: '法务函批次-20240502-001',
    totalPages: 80,
    printedPages: 45,
    status: 'PRINTING',
    createdAt: new Date(now.getTime() - 3600000).toISOString(),
    updatedAt: new Date(now.getTime() - 1800000).toISOString(),
    retryCount: 0,
  },
  {
    id: generateId(),
    batchName: '法务函批次-20240502-002',
    totalPages: 200,
    printedPages: 0,
    status: 'PENDING',
    createdAt: new Date(now.getTime() - 1800000).toISOString(),
    updatedAt: new Date(now.getTime() - 1800000).toISOString(),
    retryCount: 0,
  },
  {
    id: generateId(),
    batchName: '法务函批次-20240430-003',
    totalPages: 50,
    printedPages: 20,
    status: 'FAILED',
    errorMessage: '打印机连接中断',
    createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 4).toISOString(),
    retryCount: 2,
  },
];

export const mockLogistics: Logistics[] = [
  {
    id: generateId(),
    trackingNumber: 'SF1234567890123',
    courier: '顺丰速运',
    status: '已签收',
    shippedAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    deliveredAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
    currentLocation: '北京市朝阳区',
    statusHistory: [
      { status: '已发货', timestamp: new Date(now.getTime() - 86400000 * 5).toISOString(), location: '深圳转运中心', description: '快件已发出' },
      { status: '运输中', timestamp: new Date(now.getTime() - 86400000 * 4).toISOString(), location: '武汉转运中心', description: '快件已到达武汉' },
      { status: '派送中', timestamp: new Date(now.getTime() - 86400000 * 2.5).toISOString(), location: '北京市朝阳区', description: '快递员正在派送' },
      { status: '已签收', timestamp: new Date(now.getTime() - 86400000 * 2).toISOString(), location: '北京市朝阳区', description: '本人已签收' },
    ],
    createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
  },
  {
    id: generateId(),
    trackingNumber: 'JD9876543210987',
    courier: '京东物流',
    status: '派送中',
    shippedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    currentLocation: '上海市浦东新区',
    statusHistory: [
      { status: '已发货', timestamp: new Date(now.getTime() - 86400000 * 3).toISOString(), location: '上海仓库', description: '快件已发出' },
      { status: '运输中', timestamp: new Date(now.getTime() - 86400000 * 2).toISOString(), location: '上海分拨中心', description: '快件已分拨' },
      { status: '派送中', timestamp: new Date(now.getTime() - 86400000).toISOString(), location: '上海市浦东新区', description: '快递员正在派送' },
    ],
    createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000).toISOString(),
  },
];

export const mockImportBatches: ImportBatch[] = [
  {
    id: generateId(),
    fileName: '网贷催收案件列表_20240501.xlsx',
    totalCount: 150,
    validCount: 142,
    invalidCount: 8,
    status: 'COMPLETED',
    createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 2.5).toISOString(),
  },
  {
    id: generateId(),
    fileName: '法务函批量导入_20240430.xlsx',
    totalCount: 80,
    validCount: 80,
    invalidCount: 0,
    status: 'COMPLETED',
    createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 4.5).toISOString(),
  },
];

export const generateMockCases = (count: number): LawCase[] => {
  const statuses: CaseStatus[] = ['PENDING', 'VALIDATED', 'PRINTING', 'PRINTED', 'SHIPPED', 'DELIVERED', 'ERROR'];
  const names = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十', '陈明', '林华'];
  const cities = ['北京市', '上海市', '广州市', '深圳市', '杭州市', '成都市', '武汉市', '南京市'];
  
  return Array.from({ length: count }, (_, i) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const loanAmount = Math.floor(Math.random() * 500000) + 50000;
    const overdueDays = Math.floor(Math.random() * 365) + 30;
    
    return {
      id: generateId(),
      caseNumber: `FX${2024}${String(i + 100).padStart(3, '0')}`,
      debtorName: names[i % names.length] + (i > 9 ? String(i - 9) : ''),
      debtorIdCard: `${110101 + Math.floor(Math.random() * 10000)}${1980 + Math.floor(Math.random() * 20)}${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      debtorPhone: `13${Math.floor(Math.random() * 10)}${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      debtorAddress: `${cities[Math.floor(Math.random() * cities.length)]}${['朝阳区', '海淀区', '浦东新区', '天河区', '西湖区', '武侯区'][Math.floor(Math.random() * 6)]}某某路${Math.floor(Math.random() * 100) + 1}号`,
      loanAmount,
      overdueAmount: Math.floor(loanAmount * (0.3 + Math.random() * 0.3)),
      overdueDays,
      interestRate: 0.1 + Math.random() * 0.1,
      loanDate: new Date(now.getTime() - 86400000 * (overdueDays + 30)).toISOString().split('T')[0],
      caseStatus: status,
      validationErrors: status === 'ERROR' ? [{ field: 'debtorPhone', message: '手机号格式不正确' }] : undefined,
      createdAt: new Date(now.getTime() - 86400000 * Math.floor(Math.random() * 30)).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * Math.floor(Math.random() * 10)).toISOString(),
    };
  });
};
