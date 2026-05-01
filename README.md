# 外贸 SOHO 样品寄送追踪 CRM 系统

一个基于 Remix + TypeScript + Prisma + PostgreSQL 构建的全栈外贸样品寄送追踪系统，专为 SOHO 业务员设计，解决样品寄送多、客户反馈容易混乱的问题。

## 功能特性

### 📦 样品管理 (页面1)
- **样品卡片视图**：展示样品图片、属性标签、快递状态
- **表格视图**：清晰的列表展示，支持快速浏览
- **双视图切换**：卡片/列表双模式自由切换
- **快递状态时间线**：可视化展示快递运输全程
- **成本录入**：样品成本 + 快递成本明细计算
- **搜索筛选**：支持按名称、SKU、描述、标签搜索；按快递状态、产品分类筛选
- **详情面板**：点击样品卡片查看完整详情

### 👥 客户管理 (页面2)
- **销售漏斗视图**：直观展示客户在各阶段的分布
- **卡片视图**：客户信息卡片化展示
- **表格视图**：结构化数据展示
- **三种视图模式**：漏斗/卡片/列表自由切换
- **跟进记录时间线**：客户沟通历史完整记录
- **客户阶段切换**：支持从潜在客户到成交的全生命周期管理
- **意向度标识**：低/中/高/极高四档意向度
- **提醒列表**：待办事项、紧急提醒一目了然

### 🎨 CRM 风格特性
- **信息组织**：左右分栏布局，主内容区 + 详情/提醒侧栏
- **状态共享**：Remix loader 数据共享机制
- **复杂列表交互**：点击选中、高亮状态、详情展开
- **Loading 状态**：页面加载动画、骨架屏
- **Empty 状态**：无数据时友好提示
- **Error 状态**：错误处理和边界展示

## 技术栈

- **框架**: Remix 2.x (React 18)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **图表**: Recharts
- **图标**: React Icons
- **日期处理**: Day.js

## 快速开始

### 前置要求

- Node.js >= 18.0.0
- PostgreSQL 数据库
- npm 或 pnpm

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **配置数据库连接**

复制 `.env.example` 为 `.env` 并修改数据库连接字符串：
```bash
cp .env.example .env
```

编辑 `.env`:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sample_shipment_crm?schema=public"
```

3. **初始化数据库**
```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库 schema
npm run db:push

# 插入示例数据
npm run db:seed
```

4. **启动开发服务器**
```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动。

## 项目结构

```
app/
├── components/           # 通用组件
│   ├── StatusBadge.tsx      # 状态标签组件
│   ├── LoadingState.tsx     # 加载状态组件
│   ├── EmptyState.tsx       # 空状态组件
│   ├── Timeline.tsx         # 时间线组件
│   ├── ViewToggle.tsx       # 视图切换组件
│   └── SearchFilter.tsx     # 搜索筛选组件
├── routes/               # 页面路由
│   ├── _index.tsx           # 首页 - 样品管理
│   └── customers.tsx        # 客户管理页面
├── utils/                # 工具函数
│   ├── index.ts             # 通用工具
│   └── db.server.ts         # Prisma 客户端
├── root.tsx              # 根布局
└── tailwind.css          # 全局样式

prisma/
├── schema.prisma         # 数据库模型
└── seed.ts               # 种子数据
```

## 数据库模型

### Customer (客户)
- 基础信息：姓名、公司、邮箱、电话、国家
- 业务状态：阶段 (stage)、意向度 (intentLevel)、来源
- 时间追踪：创建时间、更新时间、最后联系时间、下次跟进时间
- 关联：样品、跟进记录、提醒

### Sample (样品)
- 基本属性：名称、描述、SKU、图片、分类、材质、颜色、尺寸、重量
- 成本信息：单价、数量、总成本
- 标签系统：支持多标签分类
- 关联：所属客户、快递单

### Shipment (快递单)
- 快递信息：追踪号、快递公司、状态
- 时间信息：发货日期、预计送达、实际送达
- 状态历史：完整的运输状态时间线
- 成本：快递费用

### FollowupRecord (跟进记录)
- 内容：跟进内容、联系方式
- 行动：下一步行动、行动时间
- 关联：所属客户

### Reminder (提醒)
- 内容：标题、描述
- 时间：截止时间
- 状态：是否完成、优先级
- 关联：所属客户

## 示例数据

运行 `npm run db:seed` 将插入以下示例数据：

### 客户 (5个)
1. **John Smith** - Global Trading Inc. (USA) - 样品已寄，高意向
2. **Maria Garcia** - European Imports Ltd (Spain) - 洽谈中，极高意向
3. **Ahmed Hassan** - Middle East Trading (UAE) - 已联系，中意向
4. **Sarah Chen** - Pacific Distributors (Australia) - 已成交，极高意向
5. **Alex Johnson** - North American Supplies (Canada) - 潜在客户，低意向

### 样品 (5个)
1. 无线蓝牙耳机 - 已签收
2. 智能手表 - 运输中
3. USB-C 快充充电器 - 已发货
4. 便携式蓝牙音箱 - 已签收
5. LED 台灯 - 准备中

### 跟进记录 (9条)
完整的客户沟通历史记录

### 提醒 (5条)
待办事项，按优先级分类

## 页面导航

- **样品管理** (`/`): 样品寄送追踪、成本管理、快递状态
- **客户管理** (`/customers`): 销售漏斗、客户跟进、提醒管理

## 常用命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 启动生产环境
npm run start

# 类型检查
npm run typecheck

# 代码检查
npm run lint

# 数据库操作
npm run db:generate   # 生成 Prisma Client
npm run db:push       # 推送 schema 到数据库
npm run db:seed       # 插入种子数据
npm run db:studio     # 打开 Prisma Studio
```

## 状态处理

### Loading 状态
- 页面加载时显示骨架屏
- 导航切换时显示加载动画
- 详情面板加载状态

### Empty 状态
- 无数据时显示友好提示
- 包含引导操作按钮
- 不同场景有不同的文案和图标

### Error 状态
- 根级错误边界处理
- 数据加载失败重试
- 友好的错误提示

## 设计特点

### CRM 风格信息组织
- 左右分栏布局：主内容区 + 详情侧栏
- 卡片/表格双视图切换
- 状态标签系统，直观展示业务状态
- 时间线视图，展示历史轨迹

### 复杂列表交互
- 点击选中高亮
- 详情面板展开
- 多选/单选模式
- 筛选和搜索联动

### 状态共享
- Remix loader 数据预加载
- 服务端数据获取
- 客户端状态管理
- URL 参数同步

## License

MIT
