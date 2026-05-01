# 图文快印店生产管理系统

一个基于 Nuxt 3 + TypeScript + Prisma + PostgreSQL 的全栈订单排产与取货通知系统。

## 功能特性

### 📋 生产队列页面
- **订单规格录入**：支持录入客户信息、尺寸规格、数量、材质、工艺标签等
- **优先级拖拽排序**：通过拖拽调整订单生产优先级
- **队列状态管理**：待生产 → 生产中 → 已完成 → 待取件 → 已取件
- **工艺标签**：支持彩色印刷、黑白印刷、覆膜、过胶、烫金、烫银等多种工艺标签
- **加急标记**：支持加急订单特殊标记和高亮显示
- **状态筛选**：按订单状态筛选查看
- **搜索功能**：按订单号、客户名、电话搜索

### 📦 取货管理页面
- **订单检索**：支持订单号、客户名、电话快速检索
- **扫码入库**：模拟扫码枪输入，支持手动输入订单号
- **入库状态**：订单完成 → 标记待取件 → 确认取件
- **取货通知**：支持发送取件短信通知（可扩展为真实短信服务）
- **通知记录**：查看所有通知发送历史和状态
- **未取件列表**：集中展示所有待取件订单

### 🎨 UI 特性
- **生产队列可视化**：卡片式布局，清晰展示订单信息
- **门店型高频操作界面**：大按钮、清晰的状态标签、快速操作
- **Loading/Empty/Error 状态**：完整的用户反馈机制
- **响应式设计**：适配桌面端和移动端

## 技术栈

- **前端框架**：Nuxt 3 + Vue 3 + TypeScript
- **样式框架**：Tailwind CSS
- **ORM**：Prisma
- **数据库**：PostgreSQL
- **状态管理**：Vue Composition API (ref/computed)

## 项目结构

```
print-shop-production-queue/
├── app/
│   ├── pages/
│   │   ├── index.vue      # 生产队列页面
│   │   └── pickup.vue     # 取货管理页面
│   └── app.vue            # 根组件
├── assets/
│   └── css/
│       └── main.css       # Tailwind 入口
├── components/
│   ├── StatusBadge.vue    # 状态标签组件
│   ├── PriorityBadge.vue  # 优先级标签组件
│   ├── OrderCard.vue      # 订单卡片组件
│   ├── OrderForm.vue      # 订单表单组件
│   ├── LoadingSpinner.vue # 加载状态组件
│   ├── EmptyState.vue     # 空状态组件
│   └── ErrorState.vue     # 错误状态组件
├── composables/
│   ├── useOrders.ts       # 订单管理逻辑
│   └── useNotifications.ts # 通知管理逻辑
├── prisma/
│   ├── schema.prisma      # 数据库模型
│   └── seed.ts            # 示例数据
├── server/
│   ├── api/
│   │   ├── orders/        # 订单 API
│   │   └── notifications/ # 通知 API
│   └── utils/
│       └── prisma.ts      # Prisma 客户端
├── types/
│   └── index.ts           # 类型定义
├── .env                   # 环境变量
├── nuxt.config.ts         # Nuxt 配置
├── tailwind.config.js     # Tailwind 配置
└── package.json
```

## 快速开始

### 1. 环境准备

确保已安装：
- Node.js 18+
- PostgreSQL 数据库
- npm 或 yarn

### 2. 安装依赖

```bash
npm install
```

### 3. 配置数据库

1. 创建 PostgreSQL 数据库：
```sql
CREATE DATABASE print_shop;
```

2. 修改 `.env` 文件中的数据库连接信息：
```env
DATABASE_URL="postgresql://用户名:密码@localhost:5432/print_shop?schema=public"
```

### 4. 初始化数据库

```bash
# 运行数据库迁移
npm run db:push

# 或使用 migrate（生产环境推荐）
# npm run db:migrate
```

### 5. 导入示例数据

```bash
npm run db:seed
```

这将创建 8 个示例订单，覆盖各种状态：
- 2 个待生产订单
- 2 个生产中订单
- 1 个已完成订单
- 2 个待取件订单
- 1 个已取件订单

### 6. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 数据库模型

### Order（订单表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | UUID 主键 |
| orderNumber | String | 订单号（唯一） |
| customerName | String | 客户姓名 |
| customerPhone | String | 联系电话 |
| width | Float | 宽度 |
| height | Float | 高度 |
| unit | String | 单位（mm/cm/m/inch） |
| quantity | Int | 数量 |
| material | String | 材质 |
| processTags | String[] | 工艺标签数组 |
| isUrgent | Boolean | 是否加急 |
| priority | Enum | 优先级（LOW/NORMAL/HIGH/URGENT） |
| status | Enum | 状态（PENDING/IN_PRODUCTION/COMPLETED/READY_FOR_PICKUP/PICKED_UP） |
| queuePosition | Int | 队列位置 |
| notes | String | 备注 |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |
| completedAt | DateTime | 完成时间 |
| pickedUpAt | DateTime | 取件时间 |

### Notification（通知表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | UUID 主键 |
| orderId | String | 关联订单 ID |
| type | String | 通知类型 |
| sentAt | DateTime | 发送时间 |
| method | String | 发送方式（SMS/WECHAT/PHONE/EMAIL） |
| recipient | String | 接收人 |
| message | String | 消息内容 |
| isDelivered | Boolean | 是否已送达 |

## 状态流转

```
PENDING（待生产）
    ↓ 点击"开始生产"
IN_PRODUCTION（生产中）
    ↓ 点击"完成生产"
COMPLETED（已完成）
    ↓ 点击"标记待取件"
READY_FOR_PICKUP（待取件）
    ↓ 点击"确认取件"
PICKED_UP（已取件）
```

## API 接口

### 订单 API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/orders | 获取订单列表（支持 status 和 search 参数） |
| GET | /api/orders/:id | 获取订单详情 |
| POST | /api/orders | 创建新订单 |
| PUT | /api/orders/:id | 更新订单 |
| POST | /api/orders/reorder | 重新排序订单 |

### 通知 API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/notifications | 获取通知列表（支持 orderId 参数） |
| POST | /api/notifications | 创建新通知 |

## 可用命令

```bash
# 开发
npm run dev              # 启动开发服务器

# 构建
npm run build            # 构建生产版本
npm run preview          # 预览生产构建

# 数据库
npm run db:migrate       # 运行数据库迁移
npm run db:push          # 推送 schema 到数据库
npm run db:seed          # 导入示例数据
npm run db:studio        # 打开 Prisma Studio（数据库可视化）
```

## 扩展建议

### 1. 集成真实短信服务
可集成阿里云短信、腾讯云短信等服务，替换 `sendPickupNotification` 中的模拟实现。

### 2. 添加条形码/二维码扫描
集成 `@zxing/library` 或 `quagga` 实现真实的扫码功能。

### 3. 添加打印功能
集成浏览器打印 API，支持打印订单标签和取件单。

### 4. 添加数据统计
添加仪表盘页面，展示订单统计、生产效率等数据。

### 5. 添加用户权限
支持多用户登录，区分管理员和普通操作员。

## License

MIT
