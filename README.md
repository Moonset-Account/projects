# 电商退货售后工单处理与质检记录系统

一个基于 React + TypeScript + Prisma + SQLite 的全栈电商退货售后管理系统，专为处理大量退货工单、跟踪物流状态、进行质检评级和二次销售决策而设计。

## 技术栈

- **前端框架**: Next.js 14 (App Router) + React 18
- **编程语言**: TypeScript
- **数据库**: SQLite (通过 Prisma 管理)
- **ORM**: Prisma
- **样式**: Tailwind CSS
- **图表**: Recharts
- **图标**: Lucide React

## 功能特性

### 页面1: 退货工单录入与物流状态追踪

- **工单创建**: 支持创建新的退货工单，包含订单信息、客户信息、商品信息、退货原因和物流信息
- **退货原因分类**: 支持多种退货原因分类（质量问题、发错商品、尺码不符、运输损坏等）
- **物流单号录入**: 支持录入物流单号和物流公司信息
- **状态时间线**: 展示工单状态变更的完整历史记录，可视化展示整个处理流程
- **图片上传**: 支持上传退货商品图片作为证据
- **工单状态机**: 工单状态按照标准流程流转（已创建 → 等待退货 → 运输中 → 已入库 → 质检中 → 质检完成 → 已处理）

### 页面2: 质检结论录入与商品二次处理看板

- **质检评级**: 支持五级质检评级（优秀、良好、一般、较差、不合格）
- **缺陷标注图**: 支持在商品图片上标注缺陷位置，记录缺陷类型和严重程度
- **处置建议**: 支持多种处置方式（重新上架、折扣销售、报废、退回供应商、捐赠）
- **批量操作**: 支持批量选择质检记录进行批量修改处置建议
- **成本损失汇总**: 自动计算并展示成本损失、维修成本、预估剩余价值等关键指标
- **数据看板**: 可视化展示工单状态分布、质检评级分布、处置建议分布等统计数据

### 通用特性

- **示例数据**: 内置完整的示例数据，包含多种场景的工单和质检记录
- **Loading/Empty/Error 状态**: 所有页面都包含完善的加载、空数据和错误状态展示
- **响应式设计**: 适配桌面端和移动端
- **搜索筛选**: 支持按关键字搜索和按状态筛选

## 项目结构

```
ecommerce-return-aftersale-desk/
├── app/
│   ├── api/
│   │   ├── dashboard/
│   │   │   └── route.ts          # 看板数据 API
│   │   ├── inspections/
│   │   │   ├── [id]/
│   │   │   │   └── route.ts      # 单个质检记录 API
│   │   │   └── route.ts          # 质检记录列表 API
│   │   └── tickets/
│   │       ├── [id]/
│   │       │   ├── route.ts      # 单个工单 API
│   │       │   └── status/
│   │       │       └── route.ts  # 工单状态更新 API
│   │       └── route.ts          # 工单列表 API
│   ├── dashboard/
│   │   └── page.tsx              # 数据看板页面
│   ├── inspections/
│   │   ├── [id]/
│   │   │   └── page.tsx          # 质检记录详情页面
│   │   └── page.tsx              # 质检记录列表页面
│   ├── tickets/
│   │   ├── [id]/
│   │   │   └── page.tsx          # 工单详情页面
│   │   └── page.tsx              # 工单管理页面
│   ├── globals.css               # 全局样式
│   ├── layout.tsx                # 根布局
│   └── page.tsx                  # 首页（重定向到工单管理）
├── components/
│   ├── Empty.tsx                 # 空状态组件
│   ├── Error.tsx                 # 错误状态组件
│   └── Loading.tsx               # 加载状态组件
├── lib/
│   ├── prisma.ts                 # Prisma 客户端
│   └── utils.ts                  # 工具函数和常量
├── prisma/
│   ├── schema.prisma             # Prisma 数据模型
│   └── seed.ts                   # 示例数据种子
├── next.config.js                # Next.js 配置
├── tailwind.config.js            # Tailwind 配置
├── tsconfig.json                 # TypeScript 配置
└── package.json                  # 项目依赖
```

## 数据模型

### 核心模型

- **Ticket (工单)**: 退货工单的核心数据模型，包含订单、客户、商品、退货原因、物流、状态等信息
- **StatusHistoryEntry (状态历史)**: 记录工单状态变更的历史
- **TicketImage (工单图片)**: 关联工单的商品图片
- **ImageAnnotation (图片标注)**: 图片上的缺陷标注
- **DefectMarking (缺陷标记)**: 具体的缺陷位置和描述
- **Inspection (质检记录)**: 商品质检的评级、处置建议和成本分析

### 枚举类型

- **ReturnReason**: 退货原因分类
- **TicketStatus**: 工单状态
- **QualityRating**: 质检评级
- **DispositionType**: 处置建议类型
- **DefectType**: 缺陷类型

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 生成 Prisma 客户端
npm run db:generate

# 创建数据库迁移
npm run db:migrate

# 填充示例数据
npm run db:seed
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可使用系统。

### 4. 查看数据库 (可选)

```bash
npm run db:studio
```

这会打开 Prisma Studio，让你可以在浏览器中查看和编辑数据库数据。

## 主要功能页面

### 工单管理页面 (`/tickets`)

- 查看所有退货工单列表
- 支持搜索和按状态筛选
- 创建新工单
- 查看工单详情
- 删除工单

### 工单详情页面 (`/tickets/[id]`)

- 查看工单完整信息
- 查看状态时间线
- 查看和管理商品图片
- 推进工单状态

### 质检记录页面 (`/inspections`)

- 查看所有质检记录
- 支持批量操作
- 创建新质检记录
- 查看质检详情
- 删除质检记录

### 质检详情页面 (`/inspections/[id]`)

- 查看完整质检报告
- 查看缺陷标注图
- 查看关联工单信息
- 查看成本分析

### 数据看板页面 (`/dashboard`)

- 关键指标概览
- 工单状态分布图表
- 处置建议分布图表
- 质检评级与价值分析图表
- 最近工单列表

## 工单状态流程

系统工单按照以下标准流程流转：

1. **已创建 (CREATED)** - 客户提交退货申请
2. **等待退货 (AWAITING_RETURN)** - 审核通过，等待客户寄回商品
3. **运输中 (IN_TRANSIT)** - 商品已寄出，物流运输中
4. **已入库 (DELIVERED_WAREHOUSE)** - 商品已送达仓库
5. **质检中 (UNDER_INSPECTION)** - 质检人员正在对商品进行检查
6. **质检完成 (INSPECTION_COMPLETED)** - 质检完成，等待处置决策中
7. **已处理 (PROCESSED)** - 处理完成

其他状态：
- **已取消 (CANCELLED)** - 工单已取消
- **已退款 (REFUNDED)** - 已完成退款
- **已换货 (EXCHANGED)** - 已完成换货

## 开发命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run db:generate` | 生成 Prisma 客户端 |
| `npm run db:migrate` | 运行数据库迁移 |
| `npm run db:seed` | 填充示例数据 |
| `npm run db:studio` | 打开 Prisma Studio |

## 示例数据

运行 `npm run db:seed` 会创建以下示例数据：

- 6 个不同状态的退货工单
- 2 个质检记录（含成本损失分析）
- 完整的状态历史记录
- 商品图片使用 AI 生成的示例图片

## 注意事项

1. **图片上传**: 当前版本中图片上传功能使用模拟数据，实际生产环境需要集成真实的文件存储服务
2. **图片标注**: 缺陷标注 UI 已设计，但需要进一步实现实际的绘制交互功能
3. **数据安全**: 生产环境需要添加适当的身份验证和授权机制
4. **性能优化**: 对于大量数据，可能需要添加分页和缓存机制

## 许可证

MIT License
