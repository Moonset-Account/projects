# 二手车商行收车估价与整备成本记录系统

一个基于 Next.js + TypeScript + Prisma + PostgreSQL 的全栈二手车收车估价与整备成本管理系统。

## 功能特性

### 页面1：车辆入库初检与整备项勾选页
- **多步骤表单**：车辆信息 → 缺陷清单 → 图片上传 → 整备项目 → 确认提交
- **车辆档案管理**：VIN码、车牌号、品牌型号、年份里程、收购价等基础信息
- **缺陷清单**：支持添加、编辑、删除缺陷记录，可标记严重程度和预估修复费用
- **整备项勾选**：预设常用整备项目，支持勾选和自定义费用
- **成本联动汇总**：实时计算整备总成本，包括缺陷修复和整备项目

### 页面2：最终利润结算与销售提成看板
- **收入支出明细**：展示每辆车的详细成本构成和利润
- **利润结构图**：使用 Chart.js 可视化展示利润构成（饼图）和销售趋势（柱状图）
- **提成规则预览**：支持配置基于利润率的提成规则
- **证件到期提醒**：自动检测行驶证、交强险、年检等证件到期情况
- **销售信息录入**：支持录入销售价格、销售顾问和销售日期

## 技术栈

- **前端框架**：Next.js 14 (App Router)
- **语言**：TypeScript
- **样式**：Tailwind CSS
- **数据库**：PostgreSQL
- **ORM**：Prisma
- **图表**：Chart.js + react-chartjs-2
- **提示**：react-hot-toast

## 项目结构

```
src/
├── app/
│   ├── api/
│   │   ├── commission-rules/
│   │   │   └── route.ts      # 提成规则 API
│   │   └── vehicles/
│   │       ├── [id]/
│   │       │   └── route.ts  # 单车辆 CRUD API
│   │       └── route.ts      # 车辆列表 API
│   ├── profit/
│   │   └── page.tsx          # 利润结算页面
│   ├── globals.css           # 全局样式
│   ├── layout.tsx            # 根布局
│   └── page.tsx              # 车辆入库页面
├── components/
│   ├── Navigation.tsx        # 导航栏组件
│   ├── Loading.tsx           # 加载状态组件
│   ├── EmptyState.tsx        # 空状态组件
│   └── ErrorState.tsx        # 错误状态组件
├── lib/
│   └── prisma.ts             # Prisma 客户端
└── types/
    └── index.ts              # 类型定义

prisma/
├── schema.prisma             # 数据模型
└── seed.ts                   # 示例数据种子
```

## 快速开始

### 环境要求

- Node.js 18+
- PostgreSQL 14+
- npm

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **配置数据库**

创建 PostgreSQL 数据库并更新 `.env.local` 文件：
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/used_car_dealer?schema=public"
```

3. **初始化数据库**
```bash
npx prisma db push
```

4. **导入示例数据**
```bash
npx prisma db seed
```

5. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:3000 查看应用

## 关键交互实现说明

### 1. 多步骤表单

**实现方式**：使用状态管理（useState）追踪当前步骤和已完成步骤，通过条件渲染展示对应步骤内容。

```typescript
const [currentStep, setCurrentStep] = useState<IntakeStep>('vehicle-info');
const [completedSteps, setCompletedSteps] = useState<Set<IntakeStep>>(new Set());
```

**步骤验证**：每一步前进前进行表单验证，确保必填项已填写。

### 2. 成本联动汇总

**实现方式**：使用 useMemo 或实时计算，当缺陷或整备项发生变化时自动重新计算总成本。

```typescript
const getTotalEstimatedCost = () => {
  const defectCost = formData.defects.reduce((sum, d) => sum + d.estimatedCost, 0);
  const prepCost = formData.preparationItems
    .filter(item => item.isCompleted)
    .reduce((sum, item) => sum + item.estimatedCost, 0);
  return defectCost + prepCost;
};
```

### 3. 可视化利润拆解

**实现方式**：使用 Chart.js 库，通过 react-chartjs-2 包装组件在 Next.js 中渲染。

- **饼图**：展示单辆车的成本构成（收购价、整备成本、缺陷修复、支出、利润）
- **柱状图**：对比多辆车的售价和成本

**关键配置**：
```typescript
const profitChartData = {
  labels: ['车辆收购', '整备成本', '缺陷修复', '其他支出', '利润'],
  datasets: [{
    data: [intakePrice, prepCost, defectCost, expenseCost, profit],
    backgroundColor: ['#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#10B981'],
  }],
};
```

### 4. 高密度表单体验

**实现方式**：
- **网格布局**：使用 Tailwind CSS 的 grid 系统，根据屏幕宽度自动调整列数
- **分组展示**：相关字段放在一起，使用卡片和间距区分不同模块
- **即时反馈**：输入时实时计算，提交前进行完整验证

### 5. 状态管理

**Loading 状态**：数据加载期间显示加载动画
```typescript
if (loading) return <Loading text="加载中..." />;
```

**Empty 状态**：无数据时提供友好提示和操作引导
```typescript
{vehicles.length === 0 && (
  <EmptyState
    title="暂无车辆记录"
    description="点击上方按钮开始录入第一辆车"
    action={<button onClick={() => setShowForm(true)}>新增入库</button>}
  />
)}
```

**Error 状态**：错误时显示错误信息和重试按钮
```typescript
if (error) return <ErrorState message={error} onRetry={fetchData} />;
```

### 6. 证件到期提醒

**实现方式**：计算当前日期与证件到期日期的差值，按剩余天数分类显示。

```typescript
const getDaysUntilExpiry = (date: Date | null): number => {
  if (!date) return Infinity;
  const today = new Date();
  const targetDate = new Date(date);
  const diffTime = targetDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// 90天内到期的证件需要提醒
const expiringDocuments = allDocuments.filter(doc => doc.daysLeft <= 90);
```

### 7. 提成计算

**实现方式**：根据利润率匹配对应的提成规则，计算提成金额。

```typescript
const calculateCommission = (profit: number, rules: CommissionRule[]): number => {
  const profitMargin = totalCost > 0 ? (profit / totalCost) * 100 : 0;
  
  for (const rule of rules) {
    if (profitMargin >= rule.minProfitMargin) {
      if (rule.maxProfitMargin === null || profitMargin < rule.maxProfitMargin) {
        return profit * (Number(rule.commissionRate) / 100);
      }
    }
  }
  return 0;
};
```

## 数据模型

### Vehicle (车辆)
- 基础信息：VIN、车牌、品牌、型号、年份、里程、颜色
- 价格信息：收购价、预估市场价、销售价
- 状态管理：入库中、检测中、整备中、待售、已售出
- 关联数据：缺陷、整备项、图片、证件、支出

### Defect (缺陷)
- 分类、描述、严重程度、预估费用、是否修复

### PreparationItem (整备项)
- 分类、名称、描述、预估费用、实际费用、是否完成

### Document (证件)
- 类型（行驶证、交强险、年检）、证件号、签发日期、到期日期

### Expense (支出)
- 分类、描述、金额、日期

### CommissionRule (提成规则)
- 名称、最低利润率、最高利润率、提成比例

## 示例数据

种子数据包含 3 辆示例车辆：
1. **本田雅阁 2020** - 已售出，有完整的整备记录和销售数据
2. **日产天籁 2019** - 整备中，部分整备项已完成
3. **特斯拉 Model S 2021** - 待售，整备已完成

## 可用命令

```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run start      # 启动生产服务器
npm run lint       # 代码检查
npm run db:push    # 同步数据库结构
npm run db:studio  # 打开 Prisma Studio
npm run db:seed    # 导入示例数据
```

## 注意事项

1. **数据库连接**：确保 PostgreSQL 服务已启动，数据库已创建
2. **图片存储**：当前版本使用示例图片 URL，生产环境建议集成云存储服务（如阿里云 OSS、AWS S3）
3. **表单验证**：当前实现基础验证，生产环境建议使用 zod 或 react-hook-form 进行更完善的验证
4. **权限管理**：当前版本无用户认证，生产环境建议集成 NextAuth.js

## 开发建议

1. **添加用户认证**：使用 NextAuth.js 实现登录注册
2. **图片上传**：集成 react-dropzone 实现拖拽上传，配合云存储服务
3. **导出功能**：添加 Excel/PDF 导出功能
4. **数据统计**：添加更丰富的统计图表和报表
5. **消息通知**：集成短信或邮件提醒功能
