# 二手书店多平台自动比价改价助手

一个基于 SvelteKit + TypeScript + Prisma + PostgreSQL 的全栈二手书店多平台价格管理系统。

## 业务场景

二手书店经营者通常在多个电商平台（淘宝、京东、拼多多、孔夫子旧书网、闲鱼等）销售图书，但面临以下问题：

- 各平台价格变动频繁，人工改价跟不上
- 无法实时对比竞品价格
- 库存分散管理困难
- 调价历史追溯困难
- 利润计算复杂

本系统旨在解决这些问题，提供一站式的多平台价格管理解决方案。

## 技术栈

- **前端框架**: SvelteKit 2.0
- **编程语言**: TypeScript
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **图表库**: Chart.js
- **代码规范**: ESLint + Prettier
- **测试**: Playwright (E2E) + Vitest (单元测试)

## 功能特性

### 页面1: ISBN 扫码比价页

- **ISBN 搜索/扫码**: 支持输入 ISBN 或扫码查询图书
- **多平台价格卡片**: 展示各平台当前价格、竞品价格、建议售价
- **利润试算器**: 实时计算毛利、毛利率、净利润，支持自定义费率
- **历史价格走势图表**: 可视化展示近7天各平台价格变化趋势
- **详情抽屉**: 点击查看图书完整信息和各平台价格对比
- **建议价预览**: 智能推荐最优售价

### 页面2: 多平台同步库存与调价历史页

- **库存管理表格**: 高密度表格展示各平台库存，支持批量操作
- **调价历史记录**: 完整记录所有价格调整，包括操作人、原因、状态
- **批量改价功能**: 支持选择多个平台进行批量价格调整
- **平台筛选**: 按平台快速筛选数据
- **搜索功能**: 支持按图书名称或 ISBN 搜索
- **异常提示栏**: 实时展示库存不足、操作失败等异常信息
- **操作日志**: 完整记录所有系统操作，支持错误详情查看
- **毛利变化图表**: 可视化展示毛利变化趋势

### 通用功能

- **Loading 状态**: 所有数据加载都有优雅的 loading 动画
- **Empty 状态**: 空数据时提供友好的提示
- **Error 状态**: 错误时展示明确的错误信息和重试按钮
- **响应式设计**: 完美适配桌面和移动设备

## 项目结构

```
used-book-price-sync/
├── prisma/
│   └── schema.prisma          # Prisma 数据模型
├── src/
│   ├── lib/
│   │   ├── components/         # 可复用组件
│   │   │   ├── BookDetailDrawer.svelte    # 图书详情抽屉
│   │   │   ├── Empty.svelte                  # 空状态组件
│   │   │   ├── Error.svelte                  # 错误状态组件
│   │   │   ├── InventoryRow.svelte           # 库存表格行组件
│   │   │   ├── Loading.svelte                # 加载状态组件
│   │   │   ├── OperationLogRow.svelte        # 操作日志表格行
│   │   │   ├── PriceCard.svelte              # 价格卡片组件
│   │   │   ├── PriceHistoryRow.svelte        # 调价历史表格行
│   │   │   ├── PriceTrendChart.svelte        # 价格走势图表
│   │   │   └── ProfitCalculator.svelte       # 利润试算器
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript 类型定义
│   │   ├── mockData.ts           # 模拟数据
│   │   └── prisma.ts             # Prisma 客户端
│   ├── routes/
│   │   ├── api/
│   │   │   ├── books/
│   │   │   │   └── +server.ts    # 图书搜索 API
│   │   │   ├── inventories/
│   │   │   │   └── +server.ts    # 库存管理 API
│   │   │   ├── operation-logs/
│   │   │   │   └── +server.ts    # 操作日志 API
│   │   │   ├── platforms/
│   │   │   │   └── +server.ts    # 平台列表 API
│   │   │   └── price-histories/
│   │   │       └── +server.ts    # 调价历史 API
│   │   ├── sync/
│   │   │   ├── +page.svelte      # 库存与调价历史页
│   │   │   └── +page.ts           # 页面加载逻辑
│   │   ├── +layout.svelte        # 全局布局
│   │   ├── +layout.ts             # 布局加载逻辑
│   │   ├── +page.svelte           # ISBN 比价页
│   │   └── +page.ts               # 页面加载逻辑
│   └── app.html                   # HTML 模板
├── .env.example                   # 环境变量示例
├── package.json                   # 项目依赖
├── svelte.config.js               # Svelte 配置
├── tsconfig.json                  # TypeScript 配置
└── vite.config.ts                 # Vite 配置
```

## 数据模型

### Book (图书)
- `id`: 唯一标识
- `isbn`: ISBN 号（唯一）
- `title`: 书名
- `author`: 作者
- `publisher`: 出版社
- `publishDate`: 出版日期
- `coverImage`: 封面图片
- `costPrice`: 成本价

### Platform (平台)
- `id`: 唯一标识
- `name`: 平台名称
- `code`: 平台代码
- `icon`: 图标
- `color`: 主题色
- `isActive`: 是否启用

### PriceRecord (价格记录)
- `id`: 唯一标识
- `bookId`: 图书 ID
- `platformId`: 平台 ID
- `currentPrice`: 当前价格
- `competitorPrice`: 竞品价格
- `suggestedPrice`: 建议价格
- `isLowestPrice`: 是否最低价
- `priceTrend`: 价格趋势
- `lastUpdated`: 最后更新时间

### Inventory (库存)
- `id`: 唯一标识
- `bookId`: 图书 ID
- `platformId`: 平台 ID
- `quantity`: 库存数量
- `minStock`: 最低库存
- `maxStock`: 最高库存
- `isLowStock`: 是否库存不足
- `lastChecked`: 最后检查时间

### PriceHistory (调价历史)
- `id`: 唯一标识
- `bookId`: 图书 ID
- `platformId`: 平台 ID
- `oldPrice`: 旧价格
- `newPrice`: 新价格
- `priceChange`: 价格变动
- `changePercent`: 变动百分比
- `reason`: 调价原因
- `operator`: 操作人
- `isManual`: 是否手动调整
- `isSuccess`: 是否成功
- `errorMessage`: 错误信息
- `createdAt`: 创建时间

### OperationLog (操作日志)
- `id`: 唯一标识
- `bookId`: 图书 ID（可选）
- `platformId`: 平台 ID（可选）
- `action`: 操作类型
- `details`: 操作详情
- `status`: 状态（pending/success/failed）
- `operator`: 操作人
- `errorMessage`: 错误信息
- `createdAt`: 创建时间

## 快速开始

### 环境要求

- Node.js 18+
- PostgreSQL 14+
- npm 或 pnpm

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd used-book-price-sync
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env
   ```
   编辑 `.env` 文件，配置 PostgreSQL 数据库连接：
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/used_book_price_sync?schema=public"
   ```

4. **初始化数据库**
   ```bash
   npx prisma db push
   ```

5. **生成 Prisma 客户端**
   ```bash
   npx prisma generate
   ```

6. **启动开发服务器**
   ```bash
   npm run dev
   ```

   访问 http://localhost:5173 查看应用。

### 可用脚本

- `npm run dev`: 启动开发服务器
- `npm run build`: 构建生产版本
- `npm run preview`: 预览生产构建
- `npm run check`: 类型检查
- `npm run lint`: 代码检查
- `npm run format`: 格式化代码
- `npm run test`: 运行所有测试
- `npm run test:integration`: 运行 E2E 测试
- `npm run test:unit`: 运行单元测试
- `npm run db:generate`: 生成 Prisma 客户端
- `npm run db:push`: 推送数据库 schema
- `npm run db:studio`: 打开 Prisma Studio

## API 端点

### GET /api/books
查询图书信息（支持 ISBN 查询）

**参数:**
- `isbn`: ISBN 号（必填）

**返回:**
```json
{
  "book": { ... },
  "priceRecords": [ ... ],
  "inventories": [ ... ],
  "priceTrendData": [ ... ]
}
```

### GET /api/platforms
获取所有启用的平台列表

**返回:**
```json
{
  "platforms": [ ... ]
}
```

### GET /api/inventories
获取库存列表

**参数:**
- `platformId`: 平台 ID（多选）
- `search`: 搜索关键词

**返回:**
```json
{
  "inventories": [ ... ],
  "total": 10,
  "lowStockCount": 2
}
```

### GET /api/price-histories
获取调价历史

**参数:**
- `platformId`: 平台 ID（多选）
- `search`: 搜索关键词
- `limit`: 返回数量限制

**返回:**
```json
{
  "priceHistories": [ ... ],
  "total": 50
}
```

### GET /api/operation-logs
获取操作日志

**参数:**
- `platformId`: 平台 ID（多选）
- `search`: 搜索关键词
- `status`: 状态筛选

**返回:**
```json
{
  "logs": [ ... ],
  "total": 100,
  "failedCount": 3
}
```

## 使用示例

1. **查看示例数据**
   - 打开首页（ISBN 比价页）
   - 点击「加载示例」按钮
   - 系统会加载示例图书 `JavaScript高级程序设计（第3版）` 的数据

2. **ISBN 搜索**
   - 在搜索框输入 ISBN 号，如 `9787111213826`
   - 按回车或点击「搜索」按钮

3. **查看库存管理**
   - 点击导航栏的「库存与调价」
   - 查看各平台库存状态
   - 使用平台筛选器过滤数据

4. **批量改价**
   - 在库存管理页面选择多个库存记录
   - 点击「批量改价」按钮
   - 输入新价格和原因
   - 点击「确认改价」

## 设计亮点

### 高密度表格设计
- 紧凑但不拥挤的布局
- 关键信息突出显示
- 支持大量数据高效浏览

### 图表联动
- 价格走势图表实时更新
- 多平台数据对比可视化
- 支持悬停查看详细数据

### 批量操作
- 支持多选进行批量改价
- 操作前预览确认
- 完整记录操作历史

### 详情抽屉
- 点击查看完整信息
- 不打断当前操作流程
- 可快速关闭返回

### 复杂后台可用性设计
- 清晰的视觉层次
- 直观的操作反馈
- 异常状态及时提醒
- 操作历史完整可追溯

## 注意事项

1. **当前状态**: 项目使用模拟数据，数据库连接已配置但需要实际数据库才能使用
2. **平台集成**: 目前未集成实际电商平台 API，所有数据为模拟
3. **扫码功能**: 扫码输入仅为占位符，需要实际扫码枪或摄像头集成
4. **实时同步**: 价格和库存同步为模拟，需要配置实际平台 API 才能实现

## 许可证

MIT License
