# 二手手机翻新利润系统

一个基于 Next.js + TypeScript + Prisma + SQLite 的门店二手手机回收质检与翻新利润管理系统。

## 功能特性

### 页面1：质检管理
- **IMEI 录入**：支持扫描或手动输入手机 IMEI 码，自动查重校验
- **外观照片**：支持多图上传和预览，记录手机成色状态
- **功能测试勾选**：9大类功能测试（屏幕、摄像头、电池、连接、触控、声音、按键、指纹、网络），支持逐项勾选
- **缺陷等级**：5级缺陷评估（无缺陷、轻微、中等、严重、致命）
- **成色等级**：6级成色评估（A+、A、B+、B、C、D）
- **估价区间**：根据成色和缺陷自动计算预估利润

### 页面2：利润看板
- **维修项目管理**：支持添加、编辑、删除维修项目，可分配技术员
- **配件成本追踪**：按维修类别统计成本，支持成本联动计算
- **销售价格管理**：记录最终销售价格，自动计算利润
- **利润可视化**：月度趋势图、成本饼图、销售利润对比柱状图
- **质保到期提醒**：30天内质保到期的手机高亮提醒

## 技术栈

- **框架**：Next.js 14 (App Router)
- **语言**：TypeScript
- **ORM**：Prisma
- **数据库**：SQLite
- **样式**：Tailwind CSS
- **图表**：Recharts
- **图标**：Lucide React

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
npx prisma migrate dev --name init
```

### 填充示例数据

```bash
npm run seed
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可使用系统。

## 项目结构

```
src/
├── app/
│   ├── api/           # API 路由
│   │   ├── phones/    # 手机 CRUD
│   │   ├── inspections/ # 质检 API
│   │   ├── repairs/   # 维修 API
│   │   └── profit/    # 利润统计 API
│   ├── profit/        # 利润看板页面
│   ├── page.tsx       # 质检管理页面
│   ├── layout.tsx     # 根布局
│   └── globals.css    # 全局样式
├── components/
│   ├── layout/        # 布局组件
│   ├── ui/            # UI 组件
│   ├── phone/         # 手机相关组件
│   ├── inspection/    # 质检相关组件
│   ├── repair/        # 维修相关组件
│   └── profit/        # 利润相关组件
├── lib/
│   └── db.ts          # Prisma 客户端
└── types/
    └── index.ts       # TypeScript 类型定义

prisma/
├── schema.prisma      # 数据库模型
└── seed.ts            # 示例数据种子
```

## 关键交互实现

### 1. 多步骤表单

使用状态管理实现多步骤质检流程：

```typescript
const [currentStep, setCurrentStep] = useState(0);
const steps = ['基本信息', '外观照片', '功能测试', '成色评估'];

// 步骤指示器
<StepIndicator steps={steps} currentStep={currentStep} />

// 步骤切换
const handleNext = () => setCurrentStep(prev => prev + 1);
const handlePrev = () => setCurrentStep(prev => prev - 1);
```

### 2. 图片预览与上传

使用 FileReader API 实现本地图片预览：

```typescript
const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = e.target.files;
  if (files) {
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          photos: [...prev.photos, reader.result as string],
        }));
      };
      reader.readAsDataURL(file);
    });
  }
};
```

### 3. 成本联动计算

实时计算维修成本和预估利润：

```typescript
// 获取维修总成本
const getRepairTotal = (phone: Phone) => {
  return phone.repairs?.reduce((sum, r) => sum + r.cost, 0) || 0;
};

// 计算预估利润
const estimatedProfit = parseFloat(formData.estimatedValue) - 
  phone.purchasePrice - totalRepairCost;
```

### 4. 利润可视化

使用 Recharts 实现多种图表：

```typescript
// 折线图 - 月度趋势
<LineChart data={monthlyData}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="month" />
  <YAxis tickFormatter={(value) => `¥${value}`} />
  <Tooltip />
  <Line type="monotone" dataKey="profit" stroke="#22c55e" />
</LineChart>

// 饼图 - 成本分布
<PieChart>
  <Pie data={pieData} dataKey="value" label>
    {pieData.map((_, index) => (
      <Cell fill={COLORS[index % COLORS.length]} />
    ))}
  </Pie>
</PieChart>
```

### 5. 门店收银台式界面

采用卡片式布局，支持灵活的信息展示：

```typescript
// 统计卡片
<stat-card>
  <stat-label>总利润</stat-label>
  <stat-value className="text-success-600">¥{totalProfit}</stat-value>
</stat-card>

// 状态徽章
<StatusBadge status={phone.status} />
// 输出: <span class="bg-success-50 text-success-700 ...">已售出</span>
```

### 6. Loading/Empty/Error 状态

统一的状态管理组件：

```typescript
// 加载状态
<Loading text="加载中..." fullScreen />

// 空状态
<Empty title="暂无数据" description="添加一些数据来开始使用" action={<Button>添加</Button>} />

// 错误状态
<ErrorState message="加载失败" onRetry={fetchData} />
```

## 数据库模型

### Phone (手机)
- id, imei (唯一), brand, model, storage, color
- purchasePrice (收购价), salePrice (销售价)
- status (状态), warrantyExpiry (质保到期)
- createdAt, updatedAt

### Inspection (质检)
- id, phoneId (唯一)
- conditionGrade (成色等级), defectLevel (缺陷等级)
- estimatedValue (预估价), notes, photos (JSON)
- createdAt, updatedAt

### TestItem (测试项)
- id, inspectionId, category, name, passed, notes

### Repair (维修)
- id, phoneId, category, item, cost
- technician, status, completedAt, notes

## 示例数据

系统预置了 5 台示例手机：

1. **iPhone 14 Pro** - 质检中，B+ 成色，轻微缺陷
2. **Mate 60 Pro** - 已售出，A 成色，无缺陷
3. **Xiaomi 14** - 维修中，2 项维修（屏幕更换、电池更换）
4. **OPPO Find X7** - 可销售，A+ 成色，无缺陷
5. **vivo X100 Pro** - 待处理

## 开发命令

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run start    # 启动生产服务器
npm run lint     # 代码检查
npm run seed     # 填充示例数据
```

## 许可证

MIT License
