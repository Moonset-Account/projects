# 咖啡烘焙工作室批次曲线与杯测评分系统

基于 **Nuxt 3 + TypeScript + Prisma + SQLite** 的完整全栈咖啡烘焙管理系统，专为专业烘焙工作室设计。

## 功能特性

### 页面1：烘焙批次记录与曲线对比页
- 📋 **批次列表管理**：查看所有烘焙批次，支持筛选和排序
- 📈 **温度曲线图表**：使用 ECharts 展示烘焙过程中 Bean Temp（豆温）和 Rate of Rise（升温速率）双轴曲线图
- 🔍 **多批次对比**：同时选择多个批次进行曲线对比，直观分析差异
- 🌱 **豆种信息**：记录咖啡豆的产地、处理法、品种、海拔等详细信息
- 🎯 **关键节点时间线**：展示一爆开始、一爆结束、二爆开始、出炉等关键烘焙节点
- ⚖️ **失重率自动计算**：根据生豆重量和熟豆重量自动计算失重百分比
- 📝 **批次备注**：记录烘焙过程中的观察和调整

### 页面2：杯测评分表与库存销售看板
- ☕ **专业杯测评分**：遵循 SCA（精品咖啡协会）评分标准，支持9个评分维度
- 📊 **评分雷达图**：使用 ECharts 雷达图可视化各维度得分
- 🏷️ **风味轮标签**：支持水果类、花香类、坚果类、巧克力类、香料类、焦糖类等风味标签
- 📦 **库存状态管理**：实时监控各批次库存状态（充足/不足/售罄/预订）
- 📋 **订单占用追踪**：查看待处理订单和已确认订单，了解库存占用情况
- 💡 **复烘建议**：根据杯测结果提供复烘建议和优先级提示

### 系统特性
- 🌙 **深色工作台主题**：专为长时间工作设计的深色界面
- ✅ **完整状态处理**：Loading、Empty、Error 三种状态展示
- 📱 **响应式设计**：适配桌面端、平板和移动端
- 💾 **SQLite 嵌入式数据库**：无需额外数据库服务，开箱即用
- 🔢 **TypeScript 类型安全**：全程类型安全保障
- 🔄 **API 驱动架构**：基于 Nuxt 3 Server Routes 的 RESTful API

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Nuxt.js | 3.x | 全栈框架 |
| Vue.js | 3.x | 前端框架 |
| TypeScript | 5.x | 类型系统 |
| Prisma | 7.x | ORM |
| SQLite | - | 嵌入式数据库 |
| ECharts | 5.x | 数据可视化 |
| vue-echarts | 6.x | Vue ECharts 封装 |

## 项目结构

```
coffee-roast-batch-cupping/
├── app/
│   ├── pages/
│   │   ├── index.vue      # 页面1：烘焙批次记录与曲线对比
│   │   └── cupping.vue    # 页面2：杯测评分与库存销售看板
│   └── app.vue            # 应用入口
├── assets/
│   └── css/
│       └── main.css       # 全局样式（深色主题）
├── components/
│   ├── NavBar.vue         # 导航栏组件
│   ├── LoadingState.vue   # 加载状态组件
│   ├── EmptyState.vue     # 空状态组件
│   └── ErrorState.vue     # 错误状态组件
├── prisma/
│   ├── schema.prisma      # 数据模型定义
│   ├── seed.ts            # 示例数据种子
│   └── migrations/        # 数据库迁移
├── server/
│   ├── api/               # API 路由
│   │   ├── batches/       # 烘焙批次 API
│   │   ├── beans/         # 咖啡豆 API
│   │   ├── cupping/       # 杯测评分 API
│   │   ├── inventory/     # 库存 API
│   │   └── orders/        # 订单 API
│   └── utils/
│       └── prisma.ts      # Prisma 客户端单例
├── prisma.config.ts       # Prisma 配置
├── nuxt.config.ts         # Nuxt 配置
├── package.json
└── README.md
```

## 快速开始

### 环境要求
- Node.js 18.0.0 或更高版本
- npm 或 pnpm 或 yarn

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **设置数据库**

项目已包含预配置的 SQLite 数据库 `coffee-roast.db`，其中包含示例数据。如需重新初始化：

```bash
# 生成 Prisma Client
npx prisma generate

# 执行数据库迁移
npx prisma migrate dev --name init
```

3. **启动开发服务器**
```bash
npm run dev
```

4. **访问应用**
打开浏览器访问：`http://localhost:3000`

### 生产构建

```bash
# 构建
npm run build

# 预览生产版本
npm run preview
```

## 数据模型

### CoffeeBean（咖啡豆）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| name | String | 豆种名称 |
| origin | String | 产地 |
| variety | String? | 品种 |
| process | String? | 处理法 |
| altitude | String? | 海拔 |
| flavorProfile | String? | 风味描述 |

### RoastBatch（烘焙批次）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| batchNumber | String | 批次号 |
| beanId | String | 关联咖啡豆 |
| greenWeight | Float | 生豆重量(g) |
| roastedWeight | Float | 熟豆重量(g) |
| weightLossPercent | Float | 失重率(%) |
| roastDate | DateTime | 烘焙日期 |
| roasterName | String? | 烘焙师 |
| notes | String? | 备注 |

### CurvePoint（曲线点）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| batchId | String | 关联批次 |
| timeSeconds | Int | 时间(秒) |
| temperature | Float | 温度(°C) |

### KeyNode（关键节点）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| batchId | String | 关联批次 |
| nodeType | String | 节点类型（first_crack_start/second_crack_start/drop等） |
| timeSeconds | Int | 时间(秒) |
| temperature | Float | 温度(°C) |
| notes | String? | 备注 |

### CuppingScore（杯测评分）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| batchId | String | 关联批次 |
| cuppingDate | DateTime | 杯测日期 |
| cupperName | String? | 杯测师 |
| aroma | Float | 香气(0-10) |
| flavor | Float | 风味(0-10) |
| aftertaste | Float | 余韵(0-10) |
| acidity | Float | 酸度(0-10) |
| body | Float | 醇厚度(0-10) |
| uniformity | Float | 一致性(0-10) |
| cleanCup | Float | 干净度(0-10) |
| sweetness | Float | 甜度(0-10) |
| overall | Float | 整体评价(0-10) |
| defects | Float | 缺陷扣分 |
| totalScore | Float | 总分(0-100) |
| notes | String? | 备注 |

### FlavorTag（风味标签）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| cuppingScoreId | String | 关联杯测评分 |
| name | String | 标签名称 |
| category | String? | 类别（fruity/floral/nutty等） |
| intensity | Int? | 强度(1-3) |

### Inventory（库存）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| batchId | String | 关联批次 |
| currentWeight | Float | 当前重量(g) |
| reservedWeight | Float | 已预订重量(g) |
| status | String | 状态（available/low_stock/out_of_stock/reserved） |
| location | String? | 存放位置 |

### Order（订单）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| orderNumber | String | 订单号 |
| customerName | String? | 客户名称 |
| orderDate | DateTime | 订单日期 |
| status | String | 状态（pending/confirmed/shipped/delivered/cancelled） |
| totalAmount | Float? | 订单金额 |
| notes | String? | 备注 |

### ReRoastSuggestion（复烘建议）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| cuppingScoreId | String | 关联杯测评分 |
| suggestedAction | String? | 建议操作（re-roast/adjust_profile/blend/no_action） |
| reason | String? | 原因说明 |
| targetProfile | String? | 目标曲线 |
| priority | String | 优先级（high/medium/low） |

## API 接口

### 烘焙批次
- `GET /api/batches` - 获取所有批次列表
- `POST /api/batches` - 创建新批次

### 咖啡豆
- `GET /api/beans` - 获取所有咖啡豆
- `POST /api/beans` - 创建新咖啡豆

### 杯测评分
- `GET /api/cupping` - 获取所有杯测评分
- `POST /api/cupping` - 创建新杯测评分

### 库存
- `GET /api/inventory` - 获取所有库存记录

### 订单
- `GET /api/orders` - 获取所有订单

## 示例数据

项目包含预填充的示例数据：

### 咖啡豆
1. **埃塞俄比亚 耶加雪菲 G1** - 水洗，Heirloom，1900-2200m
2. **哥伦比亚 慧兰 Supremo** - 水洗，Castillo/Caturra，1500-1800m
3. **肯尼亚 AA 涅里** - 水洗，SL28/SL34，1700-2100m

### 烘焙批次
- ETH-2026-001：耶加雪菲，失重率 18%，浅中烘焙
- COL-2026-001：哥伦比亚慧兰，失重率 21%，中深烘焙
- KEN-2026-001：肯尼亚 AA，失重率 19%，浅烘焙

### 杯测评分
- 耶加雪菲：92.0 分（花香、柑橘、蜂蜜）
- 哥伦比亚：89.3 分（坚果、焦糖、巧克力）
- 肯尼亚：93.5 分（黑醋栗、红酒、柑橘）

### 库存与订单
- 3 条库存记录（含低库存警告）
- 2 个待处理订单

## 评分等级说明

| 总分 | 等级 | 说明 |
|------|------|------|
| 90-100 | Outstanding | 卓越（精品级） |
| 85-89.99 | Excellent | 优秀 |
| 80-84.99 | Very Good | 很好 |
| < 80 | Below | 未达精品标准 |

## 开发指南

### 添加新数据模型
1. 在 `prisma/schema.prisma` 中定义模型
2. 执行 `npx prisma migrate dev` 创建迁移
3. 在 `server/api/` 下创建对应的 API 路由
4. 在前端页面中调用 API

### 自定义主题颜色
编辑 `assets/css/main.css` 中的 CSS 变量：
```css
:root {
  --accent-primary: #8b5cf6;  /* 主色调（紫色） */
  --success: #10b981;          /* 成功色（绿色） */
  --warning: #f59e0b;          /* 警告色（橙色） */
  --danger: #ef4444;           /* 危险色（红色） */
  /* ... */
}
```

## License

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
