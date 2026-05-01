# FBA 补货建议与库存预估中心

一个基于 Next.js + TypeScript + Prisma + MySQL 的跨境物流 FBA 补货建议与库存预估工具，帮助卖家既避免断货风险又防止库存积压。

## 技术栈

- **前端框架**: Next.js 13 (App Router)
- **编程语言**: TypeScript
- **ORM**: Prisma
- **数据库**: MySQL
- **样式**: Tailwind CSS
- **图表**: Recharts
- **图标**: Lucide React

## 业务场景

跨境电商卖家面临两大痛点：
1. **断货风险**: 销售旺季或供应链延迟导致库存不足，影响销售排名
2. **压货风险**: 过度备货导致资金占用和仓储成本增加

本系统通过以下方式解决问题：
- **动销速度分析**: 基于历史销售数据计算日均销量
- **在途批次跟踪**: 实时跟踪已发货未入库的批次
- **智能补货建议**: 结合库存 + 在途 + 交货期 + 安全库存计算建议补货量
- **风险等级评估**: 按可售天数自动评估断货风险等级

## 功能特性

### 页面1: SKU 动销速度分析页

- **多 SKU 趋势图**: 支持多 SKU 同时对比的折线图
- **时间范围筛选**: 支持 7天/14天/30天/60天/90天 数据范围切换
- **仓库维度切换**: 按 FBA 仓库维度筛选数据
- **风险等级卡**: 展示各 SKU 的库存风险等级和补货建议
- **信息摘要卡**: 关键指标概览（活跃 SKU、可用库存、30天销量、高风险数量）
- **图表类型切换**: 销量趋势线图、营收趋势面积图、每日对比柱状图

### 页面2: 补货预测与在途跟踪看板

- **时间线视图**: 物流节点时间线展示（订单创建→揽收→离港→到港→清关→派送→签收）
- **批次状态**: 按状态分类展示（已创建/运输中/到港待清关/清关中/已签收）
- **物流节点**: 详细的物流追踪信息和时间戳
- **补货建议说明**: 基于动销和在途的智能计算逻辑说明
- **风险等级排序**: 紧急风险/高风险/中等风险/低风险自动排序

### 高级特性

- **多图表联动**: 筛选条件变化时所有图表同步更新
- **共享状态管理**: 使用 React Context 管理全局筛选状态
- **状态组件**: 完整的 Loading/Empty/Error 状态处理
- **示例数据**: 内置种子数据，包含 5 个 SKU、90 天销售数据、5 个在途批次
- **实时数据刷新**: 支持手动刷新数据

## 项目结构

```
fba-restock-forecast-center/
├── prisma/
│   ├── schema.prisma    # 数据模型定义
│   └── seed.ts          # 示例数据种子
├── src/
│   ├── app/
│   │   ├── api/         # API 路由
│   │   │   ├── dashboard/route.ts
│   │   │   ├── recommendations/route.ts
│   │   │   ├── sales/route.ts
│   │   │   ├── shipments/route.ts
│   │   │   ├── skus/route.ts
│   │   │   └── warehouses/route.ts
│   │   ├── replenishment/
│   │   │   └── page.tsx # 补货预测页面
│   │   ├── globals.css  # 全局样式
│   │   ├── layout.tsx   # 根布局
│   │   └── page.tsx     # 动销分析页面
│   ├── components/
│   │   ├── cards/       # 卡片组件
│   │   │   ├── RiskLevelCards.tsx
│   │   │   └── SummaryCards.tsx
│   │   ├── charts/      # 图表组件
│   │   │   └── SalesCharts.tsx
│   │   ├── filters/     # 筛选组件
│   │   │   ├── SKUFilter.tsx
│   │   │   ├── TimeRangeFilter.tsx
│   │   │   └── WarehouseFilter.tsx
│   │   ├── layout/      # 布局组件
│   │   │   └── Navigation.tsx
│   │   ├── recommendations/ # 补货建议组件
│   │   │   └── RestockRecommendationCards.tsx
│   │   ├── shipments/   # 物流追踪组件
│   │   │   └── ShipmentTimeline.tsx
│   │   └── states/      # 状态组件
│   │       ├── EmptyState.tsx
│   │       ├── ErrorState.tsx
│   │       └── LoadingState.tsx
│   ├── context/         # 状态管理
│   │   └── AppContext.tsx
│   ├── lib/             # 工具函数
│   │   └── prisma.ts
│   └── types/           # 类型定义
│       └── index.ts
├── .env.local           # 环境变量
├── next.config.ts       # Next.js 配置
├── package.json         # 依赖配置
├── postcss.config.mjs   # PostCSS 配置
├── tailwind.config.ts   # Tailwind 配置
└── tsconfig.json        # TypeScript 配置
```

## 数据模型

### 核心表

1. **SKU**: 产品信息（编码、名称、价格、成本、交货期、安全库存）
2. **Warehouse**: 仓库信息（FBA 仓库）
3. **SKUInventory**: 库存信息（可用、预留、在途）
4. **SalesData**: 销售数据（每日销量、营收、订单数）
5. **Shipment**: 在途批次（状态、数量、发货/预计到达日期）
6. **ShipmentNode**: 物流节点（揽收、离港、到港、清关、派送）
7. **RestockRecommendation**: 补货建议（风险等级、建议数量、原因）

## 快速开始

### 前置条件

- Node.js 18+
- MySQL 8.0+
- npm 或 yarn

### 安装步骤

1. **安装依赖**

```bash
npm install
```

2. **配置数据库**

确保 MySQL 服务正在运行，并创建数据库：

```sql
CREATE DATABASE fba_forecast;
```

修改 `.env.local` 中的数据库连接字符串：

```env
DATABASE_URL="mysql://用户名:密码@localhost:3306/fba_forecast"
```

3. **初始化数据库**

```bash
# 生成 Prisma Client
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate --name init

# 填充示例数据
npm run prisma:seed
```

4. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000 查看应用

### 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 代码检查
npm run lint

# 数据库可视化
npm run prisma:studio

# 重新生成 Prisma Client
npm run prisma:generate
```

## 关键图表交互验证

### 页面1: 动销速度分析

1. **悬停查看详情**
   - 操作: 将鼠标悬停在图表上的任意数据点
   - 预期: 显示 tooltip 包含日期、销量、营收等详细信息

2. **图例筛选**
   - 操作: 点击图表图例中的 SKU 名称
   - 预期: 对应 SKU 的趋势线会显示/隐藏

3. **时间范围切换**
   - 操作: 点击顶部时间范围（7天/14天/30天/60天/90天）
   - 预期: 图表数据自动重新加载，显示对应时间范围的数据

4. **多 SKU 对比**
   - 操作: 在 SKU 筛选器中选择多个 SKU
   - 预期: 趋势图中显示多条不同颜色的趋势线，便于横向对比

5. **仓库切换**
   - 操作: 在仓库筛选器中选择不同仓库
   - 预期: 相关数据按仓库维度过滤

### 页面2: 补货预测与在途跟踪

1. **批次卡片点击联动**
   - 操作: 点击左侧任意一个批次卡片
   - 预期: 
     - 被点击的卡片高亮显示
     - 右侧时间线自动切换显示该批次的详细物流节点

2. **状态筛选**
   - 操作: 使用顶部状态下拉菜单选择不同状态
   - 预期: 左侧批次列表只显示对应状态的批次

3. **时间线节点**
   - 操作: 查看时间线中的节点
   - 预期:
     - 已完成的节点显示绿色勾选图标
     - 当前进行中的节点高亮显示
     - 未完成的节点显示灰色

4. **标签页切换**
   - 操作: 点击顶部「在途跟踪」和「补货建议」标签
   - 预期: 页面内容平滑切换

5. **风险等级排序**
   - 操作: 查看补货建议列表
   - 预期: 
     - 紧急风险和高风险 SKU 优先显示在顶部
     - 每个卡片显示风险等级标签、可售天数、建议补货量

## 状态组件说明

### Loading 状态
- 骨架屏加载动画
- 旋转加载图标
- 支持不同尺寸（sm/md/lg）

### Empty 状态
- 友好的空数据提示
- 包含图标、标题、描述
- 支持多种场景：无销售数据、无在途批次、无搜索结果

### Error 状态
- 错误信息展示
- 重试按钮
- 支持多种错误类型：API 错误、网络错误、数据库错误

## 示例数据说明

运行 `npm run prisma:seed` 后会生成以下示例数据：

### SKU 数据（5个）
- SKU-001: 无线蓝牙耳机 Pro（高风险，建议补货800件）
- SKU-002: 智能手表 Series 5（低风险，库存充足）
- SKU-003: 便携式充电宝 20000mAh（中等风险，建议补货1500件）
- SKU-004: 笔记本支架 可调节（中等风险，建议补货200件）
- SKU-005: RGB 游戏鼠标（低风险，在途600件）

### 在途批次（5个）
- SHP-2026-001: 运输中（SKU-001, 500件, DHL）
- SHP-2026-002: 到港待清关（SKU-002, 300件, FedEx）
- SHP-2026-003: 已签收（SKU-003, 1000件, UPS）
- SHP-2026-004: 已创建（SKU-001, 300件, DHL）
- SHP-2026-005: 清关中（SKU-005, 600件, EMS）

### 销售数据（过去90天）
- 每个 SKU 90天的历史销售数据
- 包含促销日销量波动
- 包含转化、访客等指标

## 补货建议计算逻辑

```
建议补货量 = (日均销量 × 交货期) + 安全库存 - 当前库存 - 在途数量
```

风险等级判定：
- **紧急风险 (CRITICAL)**: 可售天数 ≤ 7天
- **高风险 (HIGH)**: 可售天数 ≤ 14天
- **中等风险 (MEDIUM)**: 可售天数 ≤ 30天
- **低风险 (LOW)**: 可售天数 > 30天

压货预警：
- 可售天数 ≥ 60天时提示库存过高风险

## 开发说明

### 添加新的 API 路由

在 `src/app/api/` 目录下创建新文件夹和 `route.ts` 文件：

```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({ success: true, data: [] });
}
```

### 添加新的组件

在 `src/components/` 对应目录下创建组件，使用 TypeScript 类型注解。

### 修改数据模型

1. 修改 `prisma/schema.prisma`
2. 运行 `npm run prisma:migrate`
3. 运行 `npm run prisma:generate`

## 部署建议

### 环境要求
- Node.js 18+
- MySQL 8.0+
- 支持 Next.js 的部署平台（Vercel, Netlify, 自建服务器等）

### 环境变量
```env
DATABASE_URL="mysql://用户名:密码@主机:端口/数据库名"
NEXT_PUBLIC_APP_URL="https://你的域名"
```

## License

MIT

## 贡献

欢迎提交 Issue 和 Pull Request。
