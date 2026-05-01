# 洗车店月卡核销与施工排位大屏系统

基于 SvelteKit + TypeScript + Prisma + PostgreSQL 构建的洗车店管理系统，解决洗车高峰时排队混乱、月卡记录不清的问题。

## 功能特性

### 📋 门店操作台（首页 `/`）
- **月卡扫码核销**：支持按车牌号或卡号快速查询月卡信息
- **月卡状态显示**：清晰展示月卡有效期、剩余次数、使用状态
- **项目选择**：支持普洗、精洗、打蜡、内饰深度清洁等服务项目
- **工位分配**：智能分配空闲工位，支持手动选择
- **预计完工时间**：根据服务项目和排队情况智能预估时间
- **实时队列管理**：查看排队车辆、施工中车辆、工位状态

### 📊 实况大屏（`/dashboard`）
- **实时排队队列**：展示所有排队车辆，等待时长高亮提示
- **工位状态卡**：直观展示每个工位的使用状态和车辆进度
- **车辆进度条**：实时显示施工进度百分比和剩余时间
- **等待时长高亮**：等待超过30分钟自动高亮警示
- **统计概览**：排队数、施工中、今日完成、空闲工位等关键指标
- **自动刷新**：数据每30秒自动刷新，支持手动刷新

### 🎯 核心特性
- **双视图设计**：门店操作台（操作使用）+ 实况大屏（展示使用）
- **状态一致性**：前后端状态实时同步
- **时间预估可视化**：进度条、剩余时间、预计完成时间
- **高频操作优化**：快速搜索、一键派工、快速完成
- **示例数据**：包含完整的种子数据，开箱即用
- **状态组件**：Loading、Empty、Error 三种状态组件

## 技术栈

- **前端框架**: SvelteKit 2.0
- **语言**: TypeScript
- **ORM**: Prisma 5.0
- **数据库**: PostgreSQL
- **样式**: Tailwind CSS 3.0
- **时间处理**: Day.js
- **代码规范**: ESLint + Prettier
- **测试**: Playwright + Vitest

## 数据库设计

### 核心模型

#### MembershipCard（月卡）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| cardNumber | String | 卡号（唯一） |
| plateNumber | String | 车牌号（唯一） |
| ownerName | String | 车主姓名 |
| phone | String | 联系电话 |
| totalTimes | Int | 总次数 |
| usedTimes | Int | 已用次数 |
| status | Enum | 状态（ACTIVE/EXPIRED/SUSPENDED） |
| validFrom | DateTime | 有效期开始 |
| validTo | DateTime | 有效期结束 |

#### ServiceItem（服务项目）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| name | String | 服务名称 |
| description | String | 描述 |
| duration | Int | 预计时长（分钟） |
| price | Decimal | 价格 |
| isActive | Boolean | 是否启用 |

#### Station（工位）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| name | String | 工位名称 |
| status | Enum | 状态（AVAILABLE/OCCUPIED/MAINTENANCE） |

#### Order（订单）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| orderNumber | String | 订单号 |
| plateNumber | String | 车牌号 |
| ownerName | String | 车主姓名 |
| phone | String | 联系电话 |
| status | Enum | 状态（PENDING/IN_PROGRESS/COMPLETED/CANCELLED） |
| queuePosition | Int | 排队位置 |
| estimatedStart | DateTime | 预计开始时间 |
| estimatedEnd | DateTime | 预计结束时间 |
| actualStart | DateTime | 实际开始时间 |
| actualEnd | DateTime | 实际结束时间 |

## 快速开始

### 环境要求
- Node.js 18+
- PostgreSQL 14+
- npm 或 pnpm

### 安装步骤

1. **克隆项目并安装依赖**
```bash
cd car-wash-membership-dispatch
npm install
```

2. **配置环境变量**
```bash
# 复制环境变量示例文件
cp .env.example .env

# 编辑 .env 文件，配置数据库连接
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/car_wash?schema=public"
```

3. **创建数据库**
```bash
# 登录 PostgreSQL
psql -U postgres

# 创建数据库
CREATE DATABASE car_wash;
```

4. **初始化数据库表**
```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 推送数据库 schema
npm run prisma:push
```

5. **导入示例数据**
```bash
npm run prisma:seed
```

6. **启动开发服务器**
```bash
npm run dev
```

7. **访问系统**
- 门店操作台：http://localhost:5173/
- 实况大屏：http://localhost:5173/dashboard

## 项目结构

```
car-wash-membership-dispatch/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 示例数据种子
├── src/
│   ├── lib/
│   │   ├── components/    # 通用组件
│   │   │   ├── Loading.svelte      # 加载状态
│   │   │   ├── Empty.svelte        # 空状态
│   │   │   ├── ErrorDisplay.svelte # 错误状态
│   │   │   └── StatusBadge.svelte  # 状态标签
│   │   ├── prisma.ts       # Prisma 客户端
│   │   └── index.ts        # 模块导出
│   ├── routes/
│   │   ├── api/
│   │   │   ├── memberships/ # 月卡 API
│   │   │   ├── services/    # 服务项目 API
│   │   │   ├── stations/    # 工位 API
│   │   │   └── orders/      # 订单 API
│   │   ├── dashboard/       # 实况大屏页面
│   │   ├── +layout.svelte   # 布局组件
│   │   ├── +page.svelte     # 首页（操作台）
│   │   └── +page.server.ts  # 服务端数据加载
│   ├── app.d.ts            # 类型定义
│   ├── app.html            # HTML 模板
│   └── app.css             # 全局样式
├── .env.example            # 环境变量示例
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## API 接口

### 月卡管理
- `GET /api/memberships?plateNumber=xxx` - 按车牌号查询月卡
- `GET /api/memberships?cardNumber=xxx` - 按卡号查询月卡
- `POST /api/memberships` - 创建新月卡

### 服务项目
- `GET /api/services` - 获取所有启用的服务项目

### 工位管理
- `GET /api/stations` - 获取所有工位状态

### 订单管理
- `GET /api/orders?status=PENDING` - 获取指定状态的订单
- `POST /api/orders` - 创建新订单
- `PATCH /api/orders` - 更新订单状态

## 示例数据说明

种子数据包含以下示例内容：

### 月卡（4张）
| 卡号 | 车牌 | 车主 | 总次数 | 已用 | 状态 |
|------|------|------|--------|------|------|
| MC20240001 | 京A12345 | 张三 | 10 | 3 | 正常 |
| MC20240002 | 京B67890 | 李四 | 20 | 8 | 正常 |
| MC20240003 | 京C11111 | 王五 | 10 | 10 | 已过期 |
| MC20240004 | 京D22222 | 赵六 | 15 | 5 | 已停用 |

### 服务项目（4项）
| 名称 | 时长 | 价格 |
|------|------|------|
| 普洗 | 15分钟 | ¥30 |
| 精洗 | 30分钟 | ¥68 |
| 打蜡 | 45分钟 | ¥128 |
| 内饰深度清洁 | 60分钟 | ¥198 |

### 工位（5个）
- 1号工位、2号工位：占用（施工中）
- 3号工位、4号工位：空闲
- 5号工位：维护中

### 订单（6个）
- 施工中：2个（京A12345 精洗、京B67890 普洗）
- 排队中：3个（京E33333 打蜡、京F44444 精洗、京G55555 普洗）
- 已完成：1个（昨日订单）

## 使用说明

### 门店操作台
1. **查询月卡**：输入车牌号或卡号，点击搜索
2. **创建订单**：选择服务项目，输入车牌信息（月卡用户会自动填充）
3. **分配工位**：排队首位车辆可直接选择空闲工位开始施工
4. **完成施工**：点击施工中车辆的"完成施工"按钮

### 实况大屏
1. **自动刷新**：每30秒自动刷新数据
2. **手动刷新**：点击右下角"手动刷新"按钮
3. **高亮警示**：等待超过30分钟的车辆会红色高亮闪烁
4. **进度显示**：施工中车辆显示实时进度条和剩余时间

## 状态说明

### 月卡状态
- 🟢 **正常 (ACTIVE)**：月卡有效可使用
- ⚪ **已过期 (EXPIRED)**：已过有效期
- 🔴 **已停用 (SUSPENDED)**：手动停用

### 订单状态
- 🟡 **排队中 (PENDING)**：等待分配工位
- 🔵 **施工中 (IN_PROGRESS)**：正在工位施工
- 🟢 **已完成 (COMPLETED)**：施工完成
- ⚪ **已取消 (CANCELLED)**：订单取消

### 工位状态
- 🟢 **空闲 (AVAILABLE)**：可分配使用
- 🟡 **占用 (OCCUPIED)**：正在使用中
- 🔴 **维护 (MAINTENANCE)**：设备维护中

## 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# 类型检查
npm run check

# 代码检查
npm run lint

# 代码格式化
npm run format

# Prisma 相关
npm run prisma:generate   # 生成客户端
npm run prisma:push       # 推送 schema
npm run prisma:studio     # 打开数据库管理界面
npm run prisma:seed       # 导入种子数据

# 测试
npm run test              # 运行所有测试
npm run test:unit         # 运行单元测试
npm run test:integration  # 运行集成测试
```

## 部署

### 环境变量
确保生产环境设置以下变量：
```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname"
NODE_ENV="production"
```

### 构建部署
```bash
npm run build
npm run preview  # 本地预览
```

根据部署平台选择合适的 adapter，默认使用 `@sveltejs/adapter-auto`，支持：
- Vercel
- Netlify
- Cloudflare Pages
- Node.js 服务器

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
