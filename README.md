# 💅 美甲店服务记录与顾客回访提醒系统

一个基于 SolidStart + TypeScript + Prisma + SQLite 构建的全栈美甲店 CRM 系统，专注于顾客档案管理、服务款式记录和回访提醒功能。

## ✨ 功能特性

### 📋 页面1 - 顾客档案与服务记录

- **顾客卡片展示**：以卡片形式展示顾客信息，包含头像、姓名、电话、服务次数
- **服务历史时间线**：时间线形式展示每次服务记录，可展开查看详细信息
- **款式图片上传**：支持通过 URL 添加款式图片，点击可放大查看
- **甲油胶编号标签**：记录每次使用的甲油胶编号，便于后续参考
- **过敏备注标记**：过敏体质顾客会有醒目标识提醒

### 📅 页面2 - 回访提醒与复购统计

- **提醒列表看板**：按状态筛选待处理提醒，支持逾期/今日预警
- **回访状态流**：待处理 → 进行中 → 已完成 → 已取消 完整状态流转
- **月度复购趋势图**：Chart.js 折线图展示近6个月服务次数和复购率
- **沉默客户名单**：超过60天未到店的顾客列表，按沉默时长分级提醒

### 🎨 通用功能

- **Loading 状态**：所有数据加载过程都有加载动画
- **Empty 状态**：无数据时的友好空状态提示
- **Error 状态**：错误时的重试机制
- **移动端优先**：响应式设计，适配手机、平板、桌面端
- **示例数据**：内置 8 位顾客、25 条服务记录、多个真实提醒场景

## 🛠️ 技术栈

- **前端框架**：SolidStart (Solid.js SSR 框架)
- **类型系统**：TypeScript
- **样式方案**：Tailwind CSS
- **图表库**：Chart.js + solid-chartjs
- **日期处理**：date-fns
- **数据库**：SQLite
- **ORM**：Prisma

## 📦 安装与运行

### 前置要求

- Node.js >= 18
- npm 或 pnpm

### 安装步骤

1. **安装依赖**

```bash
npm install
```

2. **初始化数据库**

```bash
# 生成 Prisma Client
npm run db:generate

# 运行数据库迁移
npm run db:migrate -- --name init
```

3. **填充示例数据**

```bash
npm run db:seed
```

4. **启动开发服务器**

```bash
npm run dev
```

5. **打开浏览器**

访问 http://localhost:3000

## 📁 项目结构

```
nail-salon-service-revisit-crm/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 示例数据脚本
├── src/
│   ├── components/
│   │   ├── Layout.tsx     # 布局组件（导航栏、底部导航）
│   │   ├── Loading.tsx    # 加载状态组件
│   │   ├── EmptyState.tsx # 空状态组件
│   │   └── ErrorState.tsx # 错误状态组件
│   ├── lib/
│   │   ├── db.ts          # Prisma 客户端封装
│   │   └── utils.ts       # 工具函数（日期格式化、头像生成等）
│   ├── routes/
│   │   ├── api/
│   │   │   ├── customers.ts       # 顾客 API
│   │   │   ├── customers/[id].ts  # 单顾客 API
│   │   │   ├── services.ts        # 服务记录 API
│   │   │   ├── services/[id].ts   # 单服务 API
│   │   │   ├── reminders.ts       # 提醒 API
│   │   │   ├── reminders/[id].ts  # 单提醒 API
│   │   │   └── stats.ts           # 统计 API
│   │   ├── index.tsx              # 首页 - 顾客列表
│   │   ├── customers/[id].tsx     # 顾客详情页
│   │   └── reminders.tsx          # 回访提醒页
│   ├── types/
│   │   └── index.ts       # TypeScript 类型定义
│   ├── entry-client.tsx   # 客户端入口
│   └── entry-server.tsx   # 服务端入口
├── .env                   # 环境变量
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🗄️ 数据库模型

### Customer (顾客)
- `id` - 唯一标识
- `name` - 姓名
- `phone` - 电话（唯一）
- `allergyNote` - 过敏备注
- `avatar` - 头像（预留）

### ServiceRecord (服务记录)
- `id` - 唯一标识
- `customerId` - 顾客ID
- `styleName` - 款式名称
- `styleImages` - 款式图片数组
- `gelPolishCodes` - 甲油胶编号数组
- `price` - 价格
- `serviceDate` - 服务日期
- `notes` - 备注

### Reminder (回访提醒)
- `id` - 唯一标识
- `customerId` - 顾客ID
- `serviceRecordId` - 关联服务记录
- `type` - 类型（回访/复购/生日/自定义）
- `scheduledDate` - 提醒日期
- `status` - 状态（待处理/进行中/已完成/已取消）
- `notes` - 备注

## 🎯 使用指南

### 添加新顾客

1. 在顾客列表页点击右上角 **"添加顾客"** 按钮
2. 填写姓名、电话（必填）和过敏备注（可选）
3. 点击 **"确认添加"** 完成

### 添加服务记录

1. 在顾客列表点击顾客卡片进入详情页
2. 点击 **"添加服务"** 按钮
3. 填写：
   - 款式名称（必填）
   - 服务日期
   - 价格
   - 甲油胶编号（回车添加多个）
   - 款式图片（输入 URL 回车添加）
   - 备注
4. 可勾选 **"自动创建30天后的复购提醒"**
5. 点击 **"确认添加"** 完成

### 管理回访提醒

1. 进入 **"回访提醒"** 页面
2. 查看今日提醒和逾期提醒的醒目提示
3. 可按状态筛选：全部 / 待处理 / 进行中 / 已完成
4. 对每个提醒可操作：
   - **开始联系**：标记为进行中
   - **标记完成**：标记为已完成
   - **取消**：标记为已取消

### 查看复购统计

1. 在回访提醒页点击 **"复购统计"** 标签
2. 查看近6个月的月度趋势图
3. 数据卡片展示：总顾客数、本月服务、待处理提醒、本月收入

### 沉默客户

1. 在回访提醒页点击 **"沉默客户"** 标签
2. 查看超过60天未到店的顾客列表
3. 按沉默时长分级：
   - 60-75天：黄色标记
   - 75-90天：橙色标记
   - 90天以上：红色标记

## 📝 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 生成 Prisma Client
npm run db:generate

# 创建数据库迁移
npm run db:migrate -- --name migration_name

# 填充示例数据
npm run db:seed

# 打开 Prisma Studio（数据库可视化）
npm run db:studio
```

## 🎨 设计亮点

### 移动端优先体验

- **顶部导航栏**：固定顶部，包含系统名称和页面导航
- **底部标签栏**：移动端专属底部导航，快速切换页面
- **卡片式布局**：信息分组清晰，触摸友好

### 状态设计

- **Loading**：旋转动画 + 文字提示
- **Empty**：图标 + 标题 + 描述，引导用户操作
- **Error**：错误图标 + 重试按钮

### 视觉层次

- 粉色系主题，符合美甲店行业特点
- 圆角卡片 + 柔和阴影，现代感设计
- 状态标签使用对比色，信息一目了然

## 🔧 自定义配置

### 调整沉默客户阈值

修改 `src/routes/api/stats.ts` 中的 `silentDays` 变量：

```typescript
const silentDays = 60; // 默认60天
```

### 调整复购提醒天数

修改 `src/routes/api/services.ts` 中的天数：

```typescript
const reminderDate = addDays(new Date(serviceDate), 30); // 默认30天
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

💡 **提示**：首次运行时请确保执行 `npm run db:migrate` 和 `npm run db:seed` 来初始化数据库和填充示例数据。
