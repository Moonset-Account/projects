# 果园产地直发称重贴标一体化工具

一个专为果农设计的前端全栈称重贴标系统，支持在大棚中边称重边出单，操作快捷且适合触屏设备。

## 技术栈

- **前端框架**: SvelteKit 1.x
- **语言**: TypeScript
- **ORM**: Prisma 4.x
- **数据库**: SQLite

## 功能特性

### 页面1：规格选择与实时称重打印页

- ✅ **大按钮布局**: 适合触屏操作，大点击区域
- ✅ **规格切换**: 快速选择不同产品规格（红富士苹果、水晶梨、黄金梨、有机番茄等）
- ✅ **实时重量展示**: 大字号显示重量，支持微调（±0.05kg、±0.1kg、±0.5kg）
- ✅ **价格自动计算**: 根据重量和单价自动计算总价
- ✅ **标签预览**: 实时预览打印标签内容
- ✅ **触屏优化**: 支持 touch-action，避免双击缩放

### 页面2：今日装箱总数与发货汇总页

- ✅ **时间段统计**: 可选择开始和结束日期进行统计
- ✅ **订单列表**: 按时间倒序显示所有订单
- ✅ **箱数汇总**: 按产品规格汇总箱数、重量、金额
- ✅ **异常单查询**: 快速筛选异常订单
- ✅ **统计卡片**: 直观展示总箱数、总重量、总金额、异常单数

### UI/UX 特性

- ✅ **移动端优先**: 响应式设计，手机、平板、桌面通用
- ✅ **大字号布局**: 适合远距离查看和触屏操作
- ✅ **状态即时反馈**: Loading、Empty、Error 状态组件
- ✅ **低认知负担**: 简洁直观的界面设计
- ✅ **示例数据**: 内置示例数据，开箱即用

## 快速开始

### 环境要求

- Node.js >= 16.14 (推荐 18.x 或更高)
- npm >= 8.x

### 安装依赖

```bash
npm install
```

### 初始化数据库

项目已配置好 Prisma 和 SQLite，运行以下命令初始化数据库：

```bash
# 创建数据库表
npx prisma db push

# 填充示例数据
npx prisma db seed
```

### 启动开发服务器

```bash
npm run dev
```

然后访问 http://localhost:5173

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
orchard-weight-labeling-desk/
├── prisma/
│   ├── dev.db              # SQLite 数据库文件
│   ├── schema.prisma       # 数据库模型定义
│   ├── seed.ts             # 示例数据种子脚本
│   └── tsconfig.json       # 种子脚本 TypeScript 配置
├── src/
│   ├── lib/
│   │   ├── components/     # 可复用组件
│   │   │   ├── Loading.svelte    # 加载状态
│   │   │   ├── Empty.svelte      # 空状态
│   │   │   └── Error.svelte      # 错误状态
│   │   └── server/
│   │       └── prisma.ts         # Prisma 客户端初始化
│   ├── routes/
│   │   ├── api/
│   │   │   ├── specs/+server.ts  # 产品规格 API
│   │   │   ├── orders/+server.ts # 订单 API
│   │   │   └── stats/+server.ts  # 统计数据 API
│   │   ├── summary/
│   │   │   └── +page.svelte      # 汇总页面
│   │   ├── +layout.svelte        # 根布局
│   │   └── +page.svelte          # 称重页面（首页）
│   └── app.html                  # HTML 模板
├── .env                          # 环境变量
├── package.json
├── svelte.config.js
├── tsconfig.json
├── vite.config.js
└── README.md
```

## 数据库模型

### ProductSpec (产品规格)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | UUID |
| name | String | 规格名称 |
| pricePerKg | Float | 每公斤单价 |
| unit | String | 单位（默认 kg） |
| isActive | Boolean | 是否启用 |
| sortOrder | Int | 排序顺序 |

### Order (订单/装箱记录)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | UUID |
| specId | String | 关联的规格 ID |
| weight | Float | 重量（kg） |
| price | Float | 总价 |
| boxNumber | Int | 箱号 |
| status | String | 状态 |
| notes | String | 备注 |
| isException | Boolean | 是否异常单 |
| printedAt | DateTime | 打印时间 |
| createdAt | DateTime | 创建时间 |

## API 接口

### GET /api/specs

获取所有启用的产品规格列表

**响应示例:**
```json
[
  {
    "id": "uuid",
    "name": "红富士苹果(大果)",
    "pricePerKg": 8.5,
    "unit": "kg",
    "isActive": true,
    "sortOrder": 1
  }
]
```

### GET /api/orders

获取订单列表

**查询参数:**
- `startDate`: 开始日期 (YYYY-MM-DD)
- `endDate`: 结束日期 (YYYY-MM-DD)
- `isException`: 是否只显示异常单 (true/false)

### POST /api/orders

创建新订单

**请求体:**
```json
{
  "specId": "uuid",
  "weight": 12.5,
  "price": 106.25,
  "notes": "可选备注"
}
```

### GET /api/stats

获取统计数据

**查询参数:**
- `startDate`: 开始日期
- `endDate`: 结束日期
- `isException`: 是否只统计异常单

**响应示例:**
```json
{
  "totalOrders": 15,
  "todayOrders": 15,
  "totalWeight": 125.5,
  "totalPrice": 850.25,
  "exceptionOrders": 2,
  "specSummary": [
    {
      "specName": "红富士苹果(大果)",
      "count": 5,
      "weight": 50.5,
      "price": 429.25
    }
  ]
}
```

## 触屏操作指南

### 称重页面操作流程

1. **选择产品规格**: 点击顶部的规格大按钮
2. **调整重量**: 使用重量控制按钮（±0.05kg、±0.1kg、±0.5kg）调整重量，或点击"清零"重置
3. **确认价格**: 实时查看单价、重量、总价
4. **预览标签**: 右侧实时显示标签内容
5. **打印出单**: 点击底部"🖨️ 打印并出单"按钮完成操作

### 汇总页面操作

1. **选择日期范围**: 使用开始日期和结束日期筛选器
2. **筛选异常单**: 使用"筛选类型"下拉框选择"异常订单"
3. **查看统计**: 顶部统计卡片展示关键数据
4. **按规格查看**: "按规格汇总"区域展示各规格的详细数据
5. **查看订单列表**: 下方展示所有符合条件的订单详情

## 示例数据说明

运行 `npx prisma db seed` 后会创建以下示例数据：

### 产品规格

1. 红富士苹果(大果) - ¥8.5/kg
2. 红富士苹果(中果) - ¥6.0/kg
3. 水晶梨 - ¥5.5/kg
4. 黄金梨 - ¥7.0/kg
5. 有机番茄 - ¥12.0/kg

### 订单数据

- **今日订单**: 15 条记录
- **昨日订单**: 8 条记录
- **异常订单**: 2 条（包含备注说明）

## 开发指南

### 添加新产品规格

可以通过以下方式添加新产品规格：

1. 修改 `prisma/seed.ts` 文件，添加新的规格数据
2. 或者直接操作数据库（运行 `npx prisma studio` 打开可视化界面）

### 连接真实称重设备

当前版本使用模拟的重量输入。要连接真实的称重设备，可以：

1. 在 `src/routes/+page.svelte` 中添加串口通信或 WebSocket 连接
2. 监听称重设备的数据输出
3. 更新 `weight` 变量实现实时重量显示

### 自定义打印功能

当前版本的打印功能是创建订单记录。要实现实际打印，可以：

1. 添加 `window.print()` 调用打印标签预览区域
2. 或者集成第三方打印服务/驱动
3. 在 `handlePrint` 函数中添加打印逻辑

## 注意事项

1. **Node.js 版本**: 项目使用 SvelteKit 1.x，需要 Node.js >= 16.14
2. **数据库**: SQLite 适合单机部署，如需多机部署可切换到 PostgreSQL/MySQL
3. **触屏体验**: 建议在平板或大屏手机上使用以获得最佳体验
4. **生产部署**: 生产环境建议使用 `adapter-node` 或其他适合的 adapter

## License

MIT
