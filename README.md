# 云仓货架拣货与盘点系统

一个基于 Next.js + TypeScript + Prisma + SQLite 构建的小型云仓货架拣货与盘点差异系统。

## 功能特性

### 页面1: SKU 货架位绑定与补货提醒页

- **货架地图**: 可视化展示 A-E 区域的货架布局，支持区域切换
- **SKU 搜索**: 支持搜索货架编码、SKU 编码和商品名称
- **库存阈值管理**: 可设置每个货架位的最低库存阈值和最大容量
- **批量调整**: 支持多选低库存商品进行批量补货和阈值调整
- **异常标记**: 支持标记缺货、错放、损坏、过期等异常状态
- **补货提醒**: 自动检测低于阈值的库存，高亮显示需要补货的货架

### 页面2: 订单拣货路径与盘点差异看板

- **拣货任务**: 展示待拣货订单，支持按状态和优先级筛选
- **路径排序**: 自动按货架位置优化拣货路径，可视化路径进度
- **扫码确认**: 支持扫码输入，模拟扫码设备功能
- **差异记录**: 盘点时自动记录差异，创建异常标记
- **盘点完成率**: 实时统计盘点进度和差异率
- **拣货进度**: 显示订单拣货进度条，可视化完成状态

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **ORM**: Prisma
- **数据库**: SQLite
- **组件库**: 自定义组件

## 项目结构

```
micro-warehouse-shelf-picker/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 种子数据
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── shelves/
│   │   │   ├── skus/
│   │   │   ├── inventories/
│   │   │   ├── orders/
│   │   │   ├── picking-tasks/
│   │   │   ├── abnormal-tags/
│   │   │   └── inventory-checks/
│   │   ├── picking/       # 拣货与盘点页面
│   │   ├── page.tsx        # 首页 (SKU货架绑定)
│   │   ├── ClientPage.tsx  # 首页客户端组件
│   │   ├── layout.tsx      # 根布局
│   │   └── globals.css     # 全局样式
│   ├── components/         # 公共组件
│   │   ├── Layout.tsx      # 布局组件
│   │   ├── Loading.tsx     # 加载状态
│   │   ├── Empty.tsx       # 空状态
│   │   ├── Error.tsx       # 错误状态
│   │   ├── StatusBadge.tsx # 状态标签
│   │   ├── SearchInput.tsx # 搜索和扫码输入
│   │   └── ShelfMap.tsx    # 货架地图
│   └── lib/
│       └── prisma.ts       # Prisma 客户端
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## 数据模型

### 核心模型

- **Shelf (货架)**: 货架编码、区域、行、列、状态
- **SKU (商品)**: SKU编码、名称、分类、单位
- **Inventory (库存)**: 货架与SKU绑定关系、库存数量、阈值
- **Order (订单)**: 订单号、客户、优先级、状态
- **OrderItem (订单项)**: 订单商品明细
- **PickingTask (拣货任务)**: 拣货路径、数量、状态
- **InventoryCheck (盘点)**: 期望数量、实际数量、差异
- **AbnormalTag (异常标记)**: 异常类型、描述、状态

## 快速开始

### 环境要求

- Node.js 18+ 
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 执行数据库迁移
npx prisma migrate dev --name init

# 导入种子数据
npx prisma db seed
```

或者使用 npm scripts:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 查看数据库

```bash
npx prisma studio
```

## 使用说明

### 页面1: SKU 货架绑定

1. **货架地图**: 点击货架查看详情，不同颜色表示不同状态
   - 绿色: 库存正常
   - 橙色: 低库存
   - 红色: 缺货
   - 灰色: 空货架或停用

2. **库存管理**: 查看所有已绑定SKU的货架，支持搜索筛选

3. **补货提醒**: 
   - 查看低于阈值的库存
   - 支持多选进行批量补货
   - 可调整库存数量和阈值

4. **异常标记**:
   - 查看所有待处理异常
   - 支持标记解决
   - 异常类型: 缺货、错放、损坏、过期、其他

### 页面2: 拣货与盘点

1. **订单列表**: 
   - 查看所有订单及其拣货进度
   - 支持按状态和优先级筛选
   - 扫码搜索订单或SKU

2. **拣货中**:
   - 展示待拣货和拣货中的订单
   - 路径可视化: 显示拣货路径和进度
   - 确认拣货: 点击"确认拣货"完成任务
   - 库存联动: 拣货完成自动扣减库存

3. **盘点差异**:
   - 查看盘点记录和差异
   - 统计完成率和差异率
   - 差异自动创建异常标记

### 扫码功能

系统支持扫码输入，点击"模拟扫码"按钮可模拟扫码设备输入。支持扫描:
- 订单号
- SKU 编码
- 货架编码

## 状态说明

### 订单状态

- `PENDING`: 待拣货
- `PICKING`: 拣货中
- `COMPLETED`: 已完成
- `CANCELLED`: 已取消

### 优先级

- `LOW`: 低
- `NORMAL`: 普通
- `HIGH`: 高
- `URGENT`: 紧急

### 异常类型

- `SHORTAGE`: 缺货
- `MISPLACED`: 错放
- `DAMAGED`: 损坏
- `EXPIRED`: 过期
- `OTHER`: 其他

### 库存状态颜色

- 绿色: 库存正常 (高于阈值)
- 橙色: 低库存 (低于或等于阈值)
- 红色: 缺货 (库存为0)
- 灰色: 空货架或停用

## API 接口

### 货架

- `GET /api/shelves` - 获取货架列表
- `GET /api/shelves/:id` - 获取货架详情
- `PUT /api/shelves/:id` - 更新货架信息

### SKU

- `GET /api/skus` - 获取SKU列表
- `POST /api/skus` - 创建SKU

### 库存

- `GET /api/inventories` - 获取库存列表
- `POST /api/inventories` - 创建库存
- `PUT /api/inventories` - 更新库存
- `POST /api/inventories/batch` - 批量更新库存

### 订单

- `GET /api/orders` - 获取订单列表
- `POST /api/orders` - 创建订单
- `GET /api/orders/:id` - 获取订单详情
- `PUT /api/orders/:id` - 更新订单状态

### 拣货任务

- `GET /api/picking-tasks` - 获取拣货任务
- `POST /api/picking-tasks` - 创建拣货任务
- `GET /api/picking-tasks/:id` - 获取任务详情
- `PUT /api/picking-tasks/:id` - 完成拣货任务

### 异常标记

- `GET /api/abnormal-tags` - 获取异常列表
- `POST /api/abnormal-tags` - 创建异常
- `PUT /api/abnormal-tags/:id` - 更新异常状态
- `DELETE /api/abnormal-tags/:id` - 删除异常

### 盘点

- `GET /api/inventory-checks` - 获取盘点记录
- `POST /api/inventory-checks` - 创建盘点记录

## 示例数据

种子数据包含:

- **200 个货架**: A-E 区域，每区5排，每排8列
- **20 个 SKU**: 涵盖饮料、食品、日用品、清洁用品等分类
- **库存记录**: 约160个货架已绑定SKU，包含随机库存数量
- **5 个订单**: 包含待拣货、拣货中、已完成状态
- **拣货任务**: 每个订单包含多个拣货任务
- **异常标记**: 3个低库存异常
- **盘点记录**: 5个盘点记录，包含差异

## 开发

### 添加新功能

1. 在 `prisma/schema.prisma` 中添加数据模型
2. 执行 `npx prisma migrate dev` 创建迁移
3. 在 `src/app/api/` 下添加 API 路由
4. 在 `src/components/` 下添加组件
5. 在 `src/app/` 下创建或修改页面

### 样式开发

使用 Tailwind CSS，配置文件在 `tailwind.config.ts`。

### 组件规范

- 优先使用现有组件
- 状态组件: Loading, Empty, Error
- 输入组件: SearchInput, BarcodeScanner
- 状态标签: StatusBadge

## 生产部署

### 构建

```bash
npm run build
```

### 启动

```bash
npm start
```

### 环境变量

```
DATABASE_URL="file:./prod.db"
```

## 注意事项

1. **数据库**: SQLite 适合小型应用，生产环境建议使用 PostgreSQL 或 MySQL
2. **权限**: 当前系统无用户权限管理，生产环境需要添加
3. **日志**: 生产环境建议添加日志系统
4. **监控**: 建议添加性能监控和错误追踪
5. **扫码**: 当前为模拟扫码，实际项目需集成真实扫码设备

## License

MIT
