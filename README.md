# 自习室座位预约与电源远程控制系统

一个功能完整的自习室管理系统，支持可视化座位预约、剩余时长倒计时、电源远程控制、收入日报管理等功能。

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **编程语言**: TypeScript
- **样式方案**: Tailwind CSS
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **日期处理**: date-fns
- **工具库**: clsx, tailwind-merge, lucide-react

## 功能特性

### 页面1：可视化座位预约与剩余时长页 (`/`)

#### 核心功能

1. **可视化座位图**
   - 按分区显示座位（VIP区、安静区、讨论区、靠窗区）
   - 支持按排和列展示座位布局
   - 座位状态实时显示（可用、使用中、已预约、通电）
   - 点击座位显示详情浮层

2. **分区筛选**
   - 支持按区域筛选座位
   - 可折叠/展开区域视图
   - 显示各区域座位使用情况

3. **时段选择**
   - 日期选择器
   - 开始时间选择（8:00 - 22:00）
   - 时长选择（1小时、2小时、3小时、4小时、半天、全天）

4. **订单确认**
   - 多步骤预订流程
   - 座位信息确认
   - 时长与价格计算
   - 余额支付支持
   - 成功反馈

5. **实时倒计时**
   - 环形进度条显示剩余时间
   - 小时/分钟双重显示
   - 低时间提醒（剩余15分钟）
   - 支持暂停/继续计时

#### 交互特性

- **URL 状态同步**: 筛选条件自动同步到 URL 参数
- **悬停详情**: 鼠标悬停显示座位详细信息
- **平滑动画**: 状态切换和过渡效果
- **移动端适配**: 响应式设计，支持手机访问

### 页面2：收入日报与用户余额管理页 (`/management`)

#### 核心功能

1. **营业概览**
   - 今日营收统计
   - 预订总数统计
   - 爽约次数统计
   - 异常断电统计
   - 与昨日对比趋势

2. **订单流水**
   - 按日期筛选订单
   - 搜索功能（座位号、用户名）
   - 订单状态显示
   - 用户信息展示
   - 异常原因标记

3. **余额变动**
   - 交易记录列表
   - 交易类型分类（充值、消费、退款、赠送）
   - 余额变动前后对比
   - 分页支持

4. **异常断电记录**
   - 断电原因展示
   - 关联用户和座位
   - 时间戳记录
   - 醒目样式提示

#### 角色权限

- **普通用户**: 只能访问座位预约页面
- **店长**: 可访问运营管理页面
- **管理员**: 拥有全部权限

## 数据模型

### User (用户)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| name | String | 姓名 |
| phone | String | 手机号（唯一） |
| email | String | 邮箱（唯一，可选） |
| role | UserRole | 角色 |
| balance | Decimal | 余额 |
| passwordHash | String | 密码哈希 |
| avatarUrl | String | 头像URL（可选） |

### Section (分区)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| name | String | 分区名称 |
| color | String | 颜色标识 |
| description | String | 描述 |

### Seat (座位)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| name | String | 座位名称 |
| seatNumber | Int | 座位号 |
| rowNumber | Int | 排号 |
| columnNumber | Int | 列号 |
| sectionId | String | 分区ID |
| pricePerHour | Decimal | 每小时价格 |
| powerStatus | PowerStatus | 电源状态 |
| isActive | Boolean | 是否可用 |
| hasSocket | Boolean | 是否有充电口 |
| notes | String | 备注 |

### Booking (预订)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| userId | String | 用户ID |
| seatId | String | 座位ID |
| status | BookingStatus | 预订状态 |
| startTime | DateTime | 开始时间 |
| endTime | DateTime | 结束时间 |
| totalHours | Decimal | 总时长 |
| totalPrice | Decimal | 总价 |
| paidAmount | Decimal | 已付金额 |
| checkInTime | DateTime | 签到时间 |
| checkOutTime | DateTime | 签退时间 |
| powerCutReason | String | 断电原因 |

### Transaction (交易)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| userId | String | 用户ID |
| bookingId | String | 关联预订ID |
| type | TransactionType | 交易类型 |
| amount | Decimal | 金额 |
| balanceBefore | Decimal | 交易前余额 |
| balanceAfter | Decimal | 交易后余额 |
| description | String | 描述 |

### PowerLog (电源日志)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| seatId | String | 座位ID |
| userId | String | 操作用户ID |
| bookingId | String | 关联预订ID |
| status | PowerStatus | 电源状态 |
| reason | String | 原因 |

### PowerCutRecord (异常断电记录)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| bookingId | String | 预订ID |
| reason | String | 断电原因 |
| cutAt | DateTime | 断电时间 |

## 枚举类型

### UserRole (用户角色)

- `USER`: 普通用户
- `MANAGER`: 店长
- `ADMIN`: 管理员

### BookingStatus (预订状态)

- `PENDING`: 待签到
- `ACTIVE`: 进行中
- `COMPLETED`: 已完成
- `CANCELLED`: 已取消
- `NO_SHOW`: 爽约

### PowerStatus (电源状态)

- `ON`: 通电
- `OFF`: 断电
- `DISABLED`: 禁用

### TransactionType (交易类型)

- `DEPOSIT`: 充值
- `PAYMENT`: 消费
- `REFUND`: 退款
- `PROMOTION`: 赠送

## API 接口

### 座位管理

- `GET /api/seats` - 获取座位列表
- `POST /api/seats` - 创建座位
- `GET /api/seats/[id]` - 获取座位详情
- `PATCH /api/seats/[id]` - 更新座位信息

### 预订管理

- `GET /api/bookings` - 获取预订列表
- `POST /api/bookings` - 创建预订
- `GET /api/bookings/[id]` - 获取预订详情
- `PATCH /api/bookings/[id]` - 更新预订（签到、签退、取消、续费、标记爽约）

### 电源控制

- `GET /api/power` - 获取电源日志
- `POST /api/power` - 切换电源状态

### 统计数据

- `GET /api/stats` - 获取营业统计

### 用户管理

- `GET /api/users` - 获取用户列表
- `POST /api/users` - 创建用户

### 交易管理

- `GET /api/transactions` - 获取交易记录
- `POST /api/transactions` - 创建交易

## 安装与运行

### 环境要求

- Node.js 18+
- PostgreSQL 14+
- npm 或 yarn 或 pnpm

### 安装步骤

1. **克隆项目**

```bash
cd study-room-seat-power-control
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/study_room?schema=public"
```

4. **初始化数据库**

```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 推送数据库 schema
npm run prisma:push

# 填充示例数据
npm run prisma:seed
```

5. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000

### 生产构建

```bash
npm run build
npm run start
```

## 示例数据

种子脚本 `prisma/seed.ts` 会创建以下示例数据：

### 用户

- **张经理**: 管理员 (admin@studyroom.com)
- **李店长**: 店长 (manager@studyroom.com)
- **王小华**: 普通用户 (余额 ¥200.00)
- **陈小明**: 普通用户 (余额 ¥150.50)
- **刘小丽**: 普通用户 (余额 ¥300.00)
- **赵小刚**: 普通用户 (余额 ¥50.00)
- **孙小红**: 普通用户 (余额 ¥500.00)

### 区域与座位

| 区域 | 座位数 | 单价 | 特点 |
|------|--------|------|------|
| VIP 区 | 6 | ¥18/小时 | 人体工学椅、独立充电口、免费茶饮 |
| 安静区 | 15 | ¥12/小时 | 禁止交谈，适合深度工作学习 |
| 讨论区 | 12 | ¥10/小时 | 允许小声讨论，配备白板 |
| 靠窗区 | 4 | ¥15/小时 | 采光良好，视野开阔 |

### 预订记录

种子脚本会创建：
- 昨天的已完成预订
- 今天的进行中预订
- 今天的待签到预订
- 一个爽约记录

### 交易记录

- 用户充值记录
- 预订消费记录
- 退款记录

## 高级交互功能

### 1. 座位图实时交互

- **悬停预览**: 鼠标悬停座位显示详细信息
- **点击选择**: 点击座位进入预订流程
- **状态反馈**: 通电座位有绿色闪烁和发光效果
- **使用中座位**: 显示用户信息和结束时间

### 2. URL 状态同步

- 筛选条件自动同步到 URL
- 支持分享链接给他人
- 刷新页面保持筛选状态

### 3. 倒计时实时更新

- 每秒更新一次倒计时
- 环形进度条可视化
- 低时间预警（剩余15分钟）
- 支持暂停/继续

### 4. 电源远程控制

- 店长可远程开关电源
- 操作记录自动保存
- 签到自动通电，签退自动断电
- 爽约自动断电

### 5. 角色权限控制

- 基于角色的页面访问控制
- 操作权限限制
- 店长和管理员可访问管理页面

### 6. 响应式设计

- 移动端优先体验
- 适配不同屏幕尺寸
- 触摸友好的交互

## 状态组件

### Loading (加载状态)

- `Loading`: 基础加载组件
- `LoadingPage`: 页面级加载
- `LoadingOverlay`: 遮罩加载层

### Empty (空状态)

- `Empty`: 通用空状态
- `EmptySeats`: 无可用座位
- `EmptyBookings`: 无预订记录
- `EmptyTransactions`: 无交易记录

### Error (错误状态)

- `Error`: 通用错误
- `NetworkError`: 网络错误
- `ServerError`: 服务器错误
- `PermissionError`: 权限不足

## 项目结构

```
study-room-seat-power-control/
├── prisma/
│   ├── schema.prisma      # 数据模型定义
│   └── seed.ts            # 种子脚本
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── bookings/
│   │   │   ├── power/
│   │   │   ├── seats/
│   │   │   ├── stats/
│   │   │   ├── transactions/
│   │   │   └── users/
│   │   ├── management/    # 运营管理页面
│   │   │   └── page.tsx
│   │   ├── globals.css    # 全局样式
│   │   ├── layout.tsx     # 根布局
│   │   └── page.tsx       # 座位预约页面
│   ├── components/
│   │   ├── booking/       # 预订相关组件
│   │   │   ├── BookingFilters.tsx
│   │   │   ├── BookingModal.tsx
│   │   │   ├── CountdownTimer.tsx
│   │   │   └── SeatMap.tsx
│   │   ├── layout/        # 布局组件
│   │   │   └── Header.tsx
│   │   ├── management/    # 管理相关组件
│   │   │   └── DailyStats.tsx
│   │   └── ui/            # UI 基础组件
│   │       ├── Badge.tsx
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Empty.tsx
│   │       ├── Error.tsx
│   │       └── Loading.tsx
│   ├── contexts/          # React Context
│   │   └── AuthContext.tsx
│   ├── lib/               # 工具库
│   │   ├── mockData.ts    # 模拟数据
│   │   ├── prisma.ts      # Prisma 客户端
│   │   └── utils.ts       # 工具函数
│   └── types/             # TypeScript 类型
│       └── index.ts
├── .env.example           # 环境变量示例
├── .gitignore
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## 开发指南

### 添加新的座位分区

1. 在 `prisma/schema.prisma` 中确保 `Section` 模型满足需求
2. 在种子脚本 `prisma/seed.ts` 中添加分区数据
3. 添加对应座位数据

### 自定义样式

修改 `tailwind.config.ts` 配置主题颜色：

```typescript
colors: {
  primary: {
    50: '#eff6ff',
    // ...
  },
  // 自定义颜色
}
```

### 添加新的 API 接口

在 `src/app/api/` 目录下创建新的路由文件，遵循现有的模式。

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue 或 Pull Request。
