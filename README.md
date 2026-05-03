# 美容院会员管理系统

一个专业的美容院会员疗程管理与复购转化系统，帮助顾问高效管理会员信息、追踪疗程进度、提升复购转化率。

## 技术栈

- **前端框架**: SolidStart + TypeScript
- **样式方案**: Tailwind CSS
- **后端**: SolidStart API Routes
- **数据库**: Prisma + SQLite
- **包管理器**: npm

## 功能特性

### 页面1：会员档案与疗程核销页

- **会员列表**: 支持按姓名、电话搜索，按皮肤类型筛选
- **会员详情**: 查看会员基本信息、皮肤状态标签、累计消费、剩余疗程次数
- **皮肤状态标签**: 干性、油性、混合性、敏感性、缺水、暗沉、色斑、细纹、松弛、痘痘肌等
- **疗程包管理**: 查看进行中的疗程包、剩余次数、进度条、有效期
- **护理记录时间线**: 按时间线展示历史护理记录，包括皮肤状态、使用产品、护理备注
- **疗程核销**: 支持快速核销疗程，记录护理备注、皮肤状态、使用产品、下次提醒日期
- **跟进记录**: 查看和管理会员跟进事项
- **购买记录**: 查看会员历史购买记录

### 页面2：顾问跟进与复购转化看板

- **数据摘要卡**: 总会员数、活跃会员、本月新增、本月业绩
- **客户分层转化漏斗**: 总会员 → 活跃会员 → 有效套餐 → 待跟进 → 已完成跟进
- **流失预警**: 自动识别超过30天未到店的高风险会员
- **跟进日历**: 可视化展示本月跟进计划
- **待跟进事项**: 按优先级展示待跟进事项，支持快速操作
- **顾问业绩排行**: 按总业绩排序展示顾问排名
- **最近护理记录**: 时间线展示最近的护理记录

### 通用功能

- **Loading 状态**: 所有数据加载都有优雅的加载动画
- **Empty 状态**: 无数据时显示友好的空状态提示
- **Error 状态**: 错误处理和重试机制
- **移动端适配**: 响应式设计，支持手机和平板设备
- **示例数据**: 内置完整的示例数据，开箱即用

## 项目结构

```
beauty-salon-treatment-member/
├── prisma/
│   ├── migrations/          # 数据库迁移文件
│   ├── schema.prisma        # 数据模型定义
│   ├── seed.ts              # 示例数据种子
│   └── dev.db               # SQLite 数据库文件
├── src/
│   ├── components/          # 可复用组件
│   │   ├── Empty.tsx        # 空状态组件
│   │   ├── ErrorState.tsx   # 错误状态组件
│   │   ├── Loading.tsx      # 加载状态组件
│   │   └── Navbar.tsx       # 导航栏组件
│   ├── lib/
│   │   └── prisma.ts        # Prisma 客户端实例
│   ├── routes/              # 页面路由
│   │   ├── api/             # API 路由
│   │   │   ├── members/
│   │   │   │   ├── [id].ts  # 单个会员 API
│   │   │   │   └── index.ts # 会员列表 API
│   │   │   ├── redeem.ts    # 疗程核销 API
│   │   │   └── stats.ts     # 统计数据 API
│   │   ├── members/
│   │   │   ├── [id].tsx     # 会员详情页
│   │   │   └── index.tsx    # 会员列表页
│   │   ├── dashboard.tsx    # 复购转化看板
│   │   └── index.tsx        # 首页
│   ├── types/
│   │   └── global.d.ts      # 全局类型定义
│   ├── app.css              # 全局样式
│   ├── entry-client.tsx     # 客户端入口
│   ├── entry-server.tsx     # 服务端入口
│   └── root.tsx             # 根组件
├── .env                     # 环境变量
├── app.config.ts            # SolidStart 配置
├── package.json             # 项目依赖
├── postcss.config.js        # PostCSS 配置
├── tailwind.config.js       # Tailwind 配置
└── tsconfig.json            # TypeScript 配置
```

## 数据模型

### 核心数据结构

- **Consultant (顾问)**: 顾问基本信息
- **Member (会员)**: 会员详细信息、皮肤标签、消费记录、关联顾问
- **Treatment (疗程项目)**: 单个护理项目定义
- **TreatmentPackage (疗程包)**: 会员购买的疗程套餐，包含剩余次数
- **CareRecord (护理记录)**: 每次护理的详细记录
- **FollowUp (跟进记录)**: 顾问跟进事项
- **Purchase (购买记录)**: 会员购买历史

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 数据库设置

项目已配置好 SQLite 数据库和示例数据，无需额外配置。如需重新初始化：

```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate

# 填充示例数据
npm run prisma:seed
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可查看应用。

### 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 查看 Prisma Studio（数据库可视化工具）
npm run prisma:studio

# 重新生成 Prisma 客户端
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate

# 填充示例数据
npm run prisma:seed
```

## 示例数据说明

项目内置了完整的示例数据，包括：

- **3 位顾问**: 张美丽、李婷婷、王芳芳
- **5 位会员**: 刘小姐、陈女士、王小姐、张女士、赵小姐
- **6 个疗程项目**: 深层清洁、补水保湿、美白淡斑、抗衰紧致、敏感修护、祛痘控油
- **5 个疗程包**: 各会员购买的不同套餐
- **6 条护理记录**: 完整的护理历史
- **6 条跟进记录**: 待跟进和已完成的跟进事项
- **5 条购买记录**: 会员购买历史

## 页面导航

- **首页**: `/` - 系统介绍和功能入口
- **会员列表**: `/members` - 查看和搜索会员列表
- **会员详情**: `/members/:id` - 查看会员详情、核销疗程
- **复购看板**: `/dashboard` - 数据分析、业绩追踪、流失预警

## 移动端适配

应用已针对移动端进行了优化：

- 响应式布局，自动适配不同屏幕尺寸
- 导航栏在移动端显示图标而非文字
- 卡片和列表在小屏设备上优化间距
- 按钮和可点击区域足够大，便于触摸操作

## 扩展开发

### 添加新的 API 接口

在 `src/routes/api/` 目录下创建新的路由文件，SolidStart 会自动将其转换为 API 端点。

### 添加新页面

在 `src/routes/` 目录下创建 `.tsx` 文件，SolidStart 会自动基于文件系统生成路由。

### 修改数据模型

1. 编辑 `prisma/schema.prisma`
2. 运行 `npm run prisma:migrate` 生成迁移
3. 运行 `npm run prisma:generate` 重新生成客户端

## 部署

### 构建生产版本

```bash
npm run build
```

### 启动生产服务器

```bash
npm run start
```

## 技术亮点

1. **全栈框架**: 使用 SolidStart 实现服务端渲染和客户端路由
2. **类型安全**: 全程使用 TypeScript，配合 Prisma 提供完整类型支持
3. **响应式设计**: 基于 Tailwind CSS 实现完美的移动端适配
4. **优雅状态处理**: 统一的 Loading、Empty、Error 状态组件
5. **数据可视化**: 转化漏斗、日历视图、排行榜等丰富的数据展示
6. **时间线记录**: 护理记录采用时间线形式，直观易读
7. **智能预警**: 自动识别流失风险会员，助力复购转化

## 许可证

MIT License
