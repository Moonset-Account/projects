# 私人定制服装工作室 - 量体数据与版型库系统

一个基于 Nuxt 3 + TypeScript + Prisma + PostgreSQL 的全栈服装定制管理系统，专为老客户换季复购场景设计。

## 功能特性

### 页面1：人体 56 项维度数据录入页
- **分组表单**：14 个数据组（基础数据、头部颈部、肩部、胸部、腰部、臀部、躯干、手臂、裆部、腿部、手部、足部、裤腰相关）
- **差值高亮**：自动计算与历史版本的差异，绿色表示增加，蓝色表示减少
- **历史对比**：可切换显示/隐藏历史版本对比，查看具体变化项
- **季节版本切换**：支持春/夏/秋/冬/四季多季节数据管理，版本号递增
- **详情抽屉**：版本对比详情抽屉，展示所有变化项的完整对比

### 页面2：历史样板图纸存储与修改记录页
- **文件预览**：样板图纸文件预览和下载功能
- **版本时间线**：可视化时间线展示所有修改历史，支持按类型筛选（创建/修改）
- **版型标签**：多标签分类管理，支持筛选
- **面料损耗信息**：主面料/里布/衬布用量计算，自动预估 5~8% 损耗率，计算建议采购量
- **详情抽屉**：版型详情抽屉，包含完整信息、图纸、面料信息、修改记录

### 专业工具型 UI 特性
- **Loading/Empty/Error 状态**：完整的三种状态组件
- **分栏布局**：响应式网格布局，桌面端 3 列，平板 2 列，移动端 1 列
- **抽屉组件**：从右侧滑入的详情抽屉，带动画过渡
- **卡片组件**：悬停效果、阴影层次、状态徽章

### 移动端适配
- 响应式断点设计（sm, lg）
- 移动端底部导航栏
- 触控友好的按钮大小
- 垂直堆叠的表单布局

## 技术栈

- **前端框架**：Nuxt 3 + Vue 3 + TypeScript
- **样式框架**：Tailwind CSS
- **数据库**：PostgreSQL + Prisma ORM
- **图标库**：Lucide Vue Next
- **日期处理**：date-fns
- **状态管理**：Vue Composition API (ref/computed)

## 项目结构

```
├── components/              # Vue 组件
│   ├── BaseLoading.vue     # Loading 状态组件
│   ├── BaseEmpty.vue       # Empty 状态组件
│   ├── BaseError.vue       # Error 状态组件
│   ├── BaseDrawer.vue      # 抽屉组件
│   ├── CustomerSelector.vue # 客户选择器
│   ├── MeasurementField.vue # 量体字段输入框
│   ├── MeasurementGroup.vue # 量体分组组件
│   ├── PatternCard.vue     # 版型卡片
│   ├── Timeline.vue        # 时间线组件
│   └── FabricInfo.vue      # 面料信息组件
│
├── composables/             # 组合式函数
│   └── useClickOutside.ts  # 点击外部检测
│
├── pages/                   # 页面路由
│   ├── measurements.vue    # 量体数据页
│   └── patterns.vue        # 版型库页
│
├── server/                  # 服务端 API
│   ├── api/
│   │   ├── customers/
│   │   │   ├── index.get.ts
│   │   │   └── [id].get.ts
│   │   ├── measurements/
│   │   │   └── [customerId].get.ts
│   │   └── patterns/
│   │       └── [customerId].get.ts
│   ├── data/
│   │   └── mockData.ts     # 示例数据
│   └── utils/
│       └── prisma.ts       # Prisma 客户端
│
├── prisma/                  # 数据库模型
│   └── schema.prisma
│
├── types/                   # TypeScript 类型
│   └── index.ts
│
├── assets/
│   └── css/
│       └── main.css         # 全局样式 + Tailwind 配置
│
├── layouts/
│   └── default.vue          # 默认布局
│
├── plugins/
│   └── directives.ts        # 自定义指令
│
├── nuxt.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 数据模型

### 核心模型

1. **Customer (客户)**
   - 基本信息：姓名、电话、性别、出生年份
   - 关联：量体数据、版型、订单

2. **Measurement (量体数据)** - 56 项维度
   - 基础数据：身高、体重 (2)
   - 头部与颈部：头围、颈围、颈宽、颈深 (4)
   - 肩部：肩宽、肩斜、肩长、前肩宽、后肩宽 (5)
   - 胸部：胸围、胸宽、胸深、胸高、胸距、上胸围等 (8)
   - 腰部：腰围、腰宽、腰深、腰高 (4)
   - 臀部：臀围、臀宽、臀深、臀高 (4)
   - 躯干：背长、前长、总长 (3)
   - 手臂：袖长、上臂围、肘围、腕围、袖山高、臂围 (6)
   - 裆部：裆深、裆长 (2)
   - 腿部：大腿围、膝围、小腿围、踝围、内长、外长、膝高、腿肚高 (8)
   - 手部：手长、手宽 (2)
   - 足部：脚长、脚宽、踝高 (3)
   - 裤腰：前浪、后浪、总浪 (3)

3. **Pattern (版型)**
   - 基本信息：名称、编号、分类、季节、版本
   - 文件信息：图纸文件 URL、类型、大小
   - 面料信息：面料类型、幅宽、用量、里布用量、衬布用量
   - 状态管理：草稿/活跃/已归档/已废弃
   - 标签系统：多标签分类

4. **PatternModification (版型修改记录)**
   - 版本号、修改时间、修改人
   - 修改描述、原因
   - 结构化变更数据 (JSON)

5. **Order (订单)**
   - 订单号、日期、季节
   - 服装类型、面料、衬里
   - 状态、优先级
   - 关联量体数据和版型

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- PostgreSQL >= 14.0

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **配置数据库连接**

复制 `.env.example` 为 `.env`，修改数据库连接字符串：
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bespoke_tailoring"
```

3. **初始化数据库**
```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 推送数据库 schema
npm run prisma:push

# 或者使用迁移
npm run prisma:migrate
```

4. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:3000

### 可用脚本

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
npm run lint         # ESLint 检查
npm run typecheck    # TypeScript 类型检查
npm run prisma:studio # 打开 Prisma Studio (数据库管理界面)
```

## 示例数据

项目内置了两个示例客户数据，可直接在开发模式下查看：

1. **张先生 (cust_001)** - 男性客户
   - 3 次量体记录（2023秋季、2024秋季、2024夏季）
   - 2 个版型（西装套装、商务衬衫）
   - 版本对比数据：腰围 +2cm、胸围 +2cm、臀围 +1cm 等

2. **李女士 (cust_002)** - 女性客户
   - 1 次量体记录（2025春季）
   - 1 个版型（真丝连衣裙）
   - 特殊体型：胸腰差较大，收腰设计

## 设计亮点

### 复杂长表单处理
- 分组折叠：每组可展开/折叠，支持完成度统计
- 渐进式填写：不需要一次填完所有字段
- 分组导航：可快速跳转到任意分组

### 历史版本对比
- 自动计算差值：当前值与上一版本的差值和百分比
- 阈值高亮：只有超过 0.5cm 的变化才高亮显示
- 变化列表：在详情抽屉中展示所有变化项

### 专业工具型 UI
- 状态徽章：清晰展示当前状态（最新版/草稿/活跃/已归档）
- 时间线：可视化的修改历史记录
- 卡片网格：信息密度适中的卡片布局
- 操作按钮：主要操作前置，次要操作折叠

### 移动端适配
- 断点设计：sm (640px), lg (1024px)
- 触控优化：44px 最小触控目标
- 底部导航：移动端专用导航栏
- 垂直堆叠：小屏幕单列布局

## License

MIT
