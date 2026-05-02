# 摄影师档期预约与交付系统

一个为独立摄影师设计的全栈档期管理与后期交付进度追踪系统。

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **样式**: Tailwind CSS
- **数据库**: SQLite + Prisma ORM
- **路由**: React Router
- **日期处理**: date-fns
- **图标**: Lucide React

## 功能特性

### 📅 页面1：档期管理（首页）

- **月视图日历**: 清晰展示每月拍摄档期，支持月份切换
- **档期冲突检测**: 自动检测日期是否已有订单，提醒可能的冲突
- **套餐选择**: 支持多种摄影套餐选择，自动计算定金
- **定金状态管理**: 记录定金金额和支付状态
- **合同文件上传预览**: 支持合同文件上传和预览
- **订单列表**: 展示所有订单，支持状态筛选和搜索
- **日期订单详情**: 侧边栏显示选中日期的订单列表
- **订单详情抽屉**: 点击订单查看完整详情，支持编辑和删除

### 🎬 页面2：后期交付进度看板

- **多阶段任务卡**: 订单按制作阶段分组展示（已预约、前期准备、拍摄日、后期制作、客户审核、交付中、已完成）
- **进度百分比**: 每个订单显示实时进度百分比
- **交付链接管理**: 管理成片交付链接
- **客户确认状态**: 追踪客户是否已确认收货
- **回款提醒**: 自动提醒逾期未付款的订单，显示剩余天数
- **阶段筛选**: 支持按制作阶段快速筛选订单
- **阶段切换**: 支持订单在不同阶段之间切换
- **搜索功能**: 支持按客户姓名、电话、地点搜索

### 🎨 UI/UX 特性

- **专业工具型设计**: 简洁高效的工作界面
- **响应式布局**: 完美适配桌面、平板和手机
- **优雅动画**: 流畅的过渡和交互动画
- **状态反馈**: Loading、Empty、Error 三种状态完整展示
- **URL 状态同步**: 路由支持状态保持
- **抽屉详情面板**: 右侧抽屉展示订单详情，不打断工作流
- **示例数据**: 内置 6 个示例订单，开箱即用

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
# 推送数据库 schema
npm run db:push

# （可选）查看数据库
npm run db:studio
```

### 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
photographer-booking-delivery-board/
├── prisma/
│   ├── schema.prisma    # 数据库模型定义
│   └── seed.ts          # 种子数据
├── src/
│   ├── components/
│   │   ├── ui/           # 通用 UI 组件
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Progress.tsx
│   │   │   ├── Loading.tsx
│   │   │   ├── Empty.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   ├── Drawer.tsx
│   │   │   └── Modal.tsx
│   │   ├── layout/       # 布局组件
│   │   │   └── Header.tsx
│   │   ├── calendar/     # 日历组件
│   │   │   └── Calendar.tsx
│   │   └── orders/       # 订单相关组件
│   │       ├── OrderCard.tsx
│   │       ├── OrderForm.tsx
│   │       └── OrderDetail.tsx
│   ├── context/          # React Context
│   │   └── AppContext.tsx
│   ├── data/             # 模拟数据
│   │   └── mockData.ts
│   ├── pages/            # 页面组件
│   │   ├── CalendarPage.tsx
│   │   └── DeliveryPage.tsx
│   ├── types/            # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/            # 工具函数
│   │   └── index.ts
│   ├── App.tsx           # 主应用组件
│   ├── main.tsx          # 入口文件
│   └── index.css         # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 数据模型

### Package（套餐）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 唯一标识 |
| name | String | 套餐名称 |
| description | String? | 套餐描述 |
| price | Decimal | 价格 |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

### Order（订单）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 唯一标识 |
| clientName | String | 客户姓名 |
| clientPhone | String | 客户电话 |
| clientEmail | String? | 客户邮箱 |
| shootDate | DateTime | 拍摄日期 |
| shootLocation | String? | 拍摄地点 |
| packageId | String | 套餐 ID |
| depositAmount | Decimal | 定金金额 |
| depositPaid | Boolean | 定金是否已付 |
| contractFileName | String? | 合同文件名 |
| notes | String? | 备注 |
| status | OrderStatus | 订单状态 |
| currentPhase | ProductionPhase | 当前阶段 |
| progressPercent | Int | 进度百分比 |
| deliveryUrl | String? | 交付链接 |
| clientConfirmed | Boolean | 客户是否确认 |
| totalPaid | Decimal | 已支付金额 |
| paymentDueDate | DateTime? | 付款截止日期 |

### Phase（阶段）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 唯一标识 |
| name | ProductionPhase | 阶段名称 |
| orderId | String | 关联订单 ID |
| startedAt | DateTime? | 开始时间 |
| completedAt | DateTime? | 完成时间 |
| isActive | Boolean | 是否当前阶段 |
| notes | String? | 备注 |

### Deliverable（交付物）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 唯一标识 |
| name | String | 交付物名称 |
| orderId | String | 关联订单 ID |
| url | String? | 交付链接 |
| description | String? | 描述 |
| isDelivered | Boolean | 是否已交付 |
| deliveredAt | DateTime? | 交付时间 |
| clientReviewed | Boolean | 客户是否查看 |

## 枚举定义

### OrderStatus（订单状态）

- `PENDING` - 待确认
- `CONFIRMED` - 已确认
- `IN_PRODUCTION` - 制作中
- `DELIVERED` - 已交付
- `COMPLETED` - 已完成
- `CANCELLED` - 已取消

### ProductionPhase（制作阶段）

- `BOOKED` - 已预约
- `PRE_PRODUCTION` - 前期准备
- `SHOOT_DAY` - 拍摄日
- `POST_PRODUCTION` - 后期制作
- `REVIEW` - 客户审核
- `DELIVERY` - 交付中
- `COMPLETED` - 已完成

## 示例数据

系统内置了 6 个示例订单，覆盖各种状态：

1. **张明** - 基础人像套餐 (制作中 / 后期制作阶段 60%)
2. **李华 & 王芳** - 婚礼跟拍 (已确认 / 前期准备阶段 15%)
3. **陈静** - 高级人像套餐 (已交付 / 交付中阶段 90%)
4. **创新科技公司** - 商业产品摄影 (待确认 / 已预约阶段 0%)
5. **王强** - 基础人像套餐 (已完成 / 已完成阶段 100%)
6. **赵雪** - 活动记录 (已确认 / 前期准备阶段 10%)

## 移动端适配

项目完全响应式，支持以下设备：

- **桌面端**: 1200px+ - 三栏布局
- **平板端**: 768px-1199px - 两栏布局
- **手机端**: < 768px - 单列布局，汉堡菜单

## 开发指南

### 添加新套餐

在 `prisma/seed.ts` 中添加新的套餐数据，然后重新运行种子脚本。

### 自定义颜色主题

修改 `tailwind.config.js` 中的 `theme.extend.colors` 配置。

### 添加新的 UI 组件

在 `src/components/ui/` 目录下创建新组件，遵循现有组件的代码风格。

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
