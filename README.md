# 花店订单管理与供货商进货追踪系统

一个基于 Next.js + TypeScript + Prisma + SQLite 的全栈花店订单管理系统，专为节假日花束订单激增时的供货和备货混乱问题设计。

## ✨ 功能特性

### 订单管理页面
- **订单卡片视图**：以卡片形式展示订单详情，包含客户信息、花束清单、交付时间
- **列表视图切换**：支持卡片/列表双视图模式
- **订单状态流转**：支持 待确认 → 已确认 → 制作中 → 已就绪 → 已交付 完整工作流
- **交付时间倒计时**：实时显示距离交付时间，加急订单高亮预警
- **打印标签预览**：支持订单标签打印预览功能
- **客户备注显示**：客户特殊要求醒目展示
- **搜索与筛选**：支持按订单号、客户姓名、状态筛选
- **节日高峰期看板**：加急订单单独预警展示

### 库存管理页面
- **库存看板**：所有花材库存状态一目了然
- **低库存红字预警**：库存低于警戒线时红字高亮显示
- **进货时间线**：以时间线形式展示进货历史记录
- **损耗记录**：支持登记花材损耗（花瓣发黄、挤压损坏等）
- **采购建议**：基于低库存自动生成采购建议
- **供货商管理**：供货商信息统一管理

### 移动端适配
- **底部导航栏**：移动端友好的底部导航
- **响应式布局**：适配不同屏幕尺寸
- **触摸友好**：按钮和交互元素适合触摸操作

### 其他特性
- **示例数据**：内置完整的示例数据，开箱即用
- **状态组件**：Loading、Empty、Error 三种状态
- **TypeScript 支持**：完整的类型定义
- **Prisma ORM**：类型安全的数据库操作

## 🛠️ 技术栈

- **前端框架**：Next.js 14 + React 19
- **开发语言**：TypeScript
- **样式方案**：Tailwind CSS 3
- **数据库**：SQLite
- **ORM**：Prisma 5
- **表单插件**：@tailwindcss/forms
- **排版插件**：@tailwindcss/typography

## 📦 项目结构

```
florist-order-supply-tracker/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 示例数据脚本
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── inventory/ # 库存 API
│   │   │   ├── orders/    # 订单 API
│   │   │   ├── purchases/  # 进货 API
│   │   │   ├── recipes/  # 花束配方 API
│   │   │   ├── suppliers/  # 供货商 API
│   │   │   └── wastages/   # 损耗 API
│   │   ├── inventory/      # 库存管理页面
│   │   │   └── page.tsx
│   │   ├── globals.css       # 全局样式
│   │   ├── layout.tsx        # 根布局
│   │   └── page.tsx          # 订单管理页面
│   ├── components/
│   │   ├── inventory/    # 库存相关组件
│   │   │   ├── PurchaseForm.tsx
│   │   │   ├── PurchaseSuggestion.tsx
│   │   │   ├── PurchaseTimeline.tsx
│   │   │   ├── StockCard.tsx
│   │   │   ├── WastageForm.tsx
│   │   │   └── index.ts
│   │   ├── layout/         # 布局组件
│   │   │   ├── Header.tsx
│   │   │   └── Navigation.tsx
│   │   ├── orders/         # 订单相关组件
│   │   │   ├── CountdownTimer.tsx
│   │   │   ├── OrderCard.tsx
│   │   │   ├── OrderForm.tsx
│   │   │   ├── PrintLabel.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── index.ts
│   │   └── ui/             # 通用 UI 组件
│   │       ├── Empty.tsx
│   │       ├── ErrorState.tsx
│   │       ├── Loading.tsx
│   │       └── index.ts
│   └── lib/
│       ├── services/       # 服务层
│       │   ├── inventoryService.ts
│       │   ├── orderService.ts
│       │   ├── purchaseService.ts
│       │   ├── recipeService.ts
│       │   ├── supplierService.ts
│       │   └── index.ts
│       ├── prisma.ts          # Prisma Client 单例
│       └── types.ts           # TypeScript 类型定义
├── .env                        # 环境变量
├── .env.example           # 环境变量示例
├── next.config.ts          # Next.js 配置
├── package.json           # 项目依赖
├── postcss.config.js       # PostCSS 配置
├── tailwind.config.ts    # Tailwind CSS 配置
└── tsconfig.json          # TypeScript 配置
```

## 🚀 快速开始

### 前置要求

- Node.js 18.0 或更高版本
- npm 或 yarn 或 pnpm

### 安装步骤

1. **克隆或下载项目到本地

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

项目已默认配置好 `.env` 文件，SQLite 数据库路径为 `file:./dev.db`

如需修改，请编辑 `.env` 文件：

```env
DATABASE_URL="file:./dev.db"
```

4. **初始化数据库**

```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库架构
npm run db:push
```

5. **填充示例数据**

```bash
npm run db:seed
```

示例数据包含：
- 3 家供货商（云南鲜花基地、荷兰进口花卉、本地绿植批发）
- 10 种花材（红玫瑰、粉玫瑰、百合、郁金香等）
- 4 个花束配方
- 4 个示例订单
- 进货记录和损耗记录

6. **启动开发服务器**

```bash
npm run dev
```

7. **打开浏览器访问**

打开浏览器访问 http://localhost:3000

## 📋 数据模型

### 主要模型定义

| 模型名称 | 描述 |
|---------|------|
| `Supplier` | 供货商信息 |
| `FlowerMaterial` | 花材库存 |
| `BouquetRecipe` | 花束配方 |
| `BouquetRecipeItem` | 配方明细 |
| `Order` | 订单信息 |
| `OrderItem` | 订单明细 |
| `PurchaseRecord` | 进货记录 |
| `WastageRecord` | 损耗记录 |
| `InventoryTransaction` | 库存交易日志 |

### 订单状态流转

```
PENDING (待确认) → CONFIRMED (已确认) → PREPARING (制作中) → READY (已就绪) → DELIVERED (已交付)
     ↓
  CANCELLED (已取消)
```

### 库存交易类型

- `PURCHASE` - 进货
- `USAGE` - 使用（制作花束）
- `WASTAGE` - 损耗
- `ADJUSTMENT` - 库存调整

## 🎯 使用指南

### 订单管理

1. **查看订单列表**
   - 在首页查看所有订单
   - 支持卡片/列表双视图切换
   - 按状态筛选订单
   - 搜索订单号、客户姓名

2. **创建新订单**
   - 点击"新建订单"按钮
   - 填写客户信息
   - 选择花束配方（支持自定义花束）
   - 设置交付时间
   - 标记是否为加急订单

3. **订单状态流转**
   - 点击订单卡片上的状态按钮
   - 支持一键切换到下一状态
   - 状态变更自动记录在数据库中

4. **打印订单标签**
   - 点击订单卡片上的"打印标签"按钮
   - 预览标签样式
   - 点击打印按钮完成打印

### 库存管理

1. **查看库存看板**
   - 切换到"库存管理"页面
   - 查看所有花材的库存状态
   - 低库存花材会有红色边框和预警标识

2. **登记进货**
   - 点击"登记进货"按钮
   - 选择花材和供货商
   - 输入进货数量和单价
   - 系统自动更新库存和交易记录

3. **登记损耗**
   - 点击"登记损耗"按钮
   - 选择花材和损耗原因
   - 输入损耗数量
   - 系统自动更新库存和损耗记录

4. **查看进货时间线**
   - 切换到"进货记录"标签页
   - 以时间线形式查看所有进货记录
   - 包含花材名称、数量、供货商、金额等信息

5. **查看采购建议**
   - 切换到"采购建议"标签页
   - 查看所有低库存花材
   - 系统自动计算建议采购量
   - 点击"立即进货"快速创建进货单

## 🔧 常用命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 代码检查
npm run lint

# 生成 Prisma Client
npm run db:generate

# 推送数据库架构
npm run db:push

# 填充示例数据
npm run db:seed

# 打开 Prisma Studio（数据库可视化工具）
npm run prisma:studio
```

## 📱 移动端适配

项目完全支持移动端访问，主要适配特性：

- **响应式布局**：使用 Tailwind CSS 的响应式前缀（sm:, md:, lg:, xl:）
- **底部导航**：移动端使用底部导航栏，桌面端使用顶部导航
- **触摸友好**：按钮和可点击区域足够大，适合手指操作
- **卡片堆叠**：移动端卡片垂直堆叠，桌面端多列布局

## 🎨 设计亮点

### 配色方案

- **主色调**：粉色系（代表鲜花主题）
- **辅助色**：绿色系（代表库存充足）
- **预警色**：红色系（代表低库存、加急订单）
- **中性色**：灰色系（用于背景、边框等）

### 组件设计

- **卡片式布局**：信息分组清晰，视觉层次分明
- **状态徽章**：不同状态使用不同颜色，一目了然
- **时间线**：进货记录使用时间线展示，历史记录清晰
- **倒计时**：实时显示交付时间，紧急情况高亮预警

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 📞 技术支持

如有问题，请提交 Issue 或联系开发者。

---

🌸 用心打造，用心传递每一份美好 🌸
