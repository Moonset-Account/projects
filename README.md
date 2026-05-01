# ☕ 咖啡厅原材料保质期与报损统计系统

一个基于 React Router + TypeScript 的前端全栈咖啡厅库存管理系统，专注于鲜奶和咖啡豆等易临期原材料的保质期监控和报损统计分析。

## ✨ 功能特性

### 📅 页面1：临期材料红字提醒页
- **FIFO 视图**：先进先出使用顺序可视化，帮助减少过期损耗
- **临期排序**：按过期时间智能排序，紧急临期优先显示
- **批次标签**：清晰的批次号和状态标签（新鲜/警告/紧急/过期）
- **库存录入**：支持快速录入新库存，自动生成批次号
- **快速报损**：一键报损，支持选择原因和备注说明

### 📊 页面2：每日报损清单录入与成本占比看板
- **原因分类**：按临期变质、储存不当、操作失误、其他原因分类统计
- **趋势图**：近7天报损金额趋势可视化
- **原料维度统计**：按原材料类型统计报损数量和金额
- **采购建议**：基于日均用量和库存天数的智能采购建议
- **新增报损**：支持从库存批次中选择进行报损录入

### 🎨 其他特性
- **移动端适配**：响应式设计，支持手机端快速操作
- **空状态设计**：友好的空数据提示和引导操作
- **Loading/Error 状态**：完善的加载和错误处理
- **示例数据**：内置丰富的模拟数据，开箱即用
- **批次状态可视化**：不同状态使用不同颜色标识（红色紧急/黄色警告/绿色新鲜）

## 🛠️ 技术栈

- **框架**: React Router 7 (Remix 继任者)
- **语言**: TypeScript
- **样式**: 原生 CSS (响应式设计)
- **图表**: SVG 原生实现
- **构建工具**: Vite

## 📦 安装与运行

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

然后访问 `http://localhost:5173` 即可使用系统。

### 3. 构建生产版本

```bash
npm run build
```

### 4. 预览生产构建

```bash
npm run preview
```

## 📁 项目结构

```
cafe-expiry-waste-dashboard/
├── src/
│   ├── components/          # 组件目录
│   │   ├── Layout.tsx        # 布局组件
│   │   ├── LoadingState.tsx  # 加载状态组件
│   │   ├── EmptyState.tsx    # 空状态组件
│   │   ├── ErrorState.tsx    # 错误状态组件
│   │   ├── BatchCard.tsx     # 批次卡片组件
│   │   ├── FIFOItem.tsx      # FIFO 列表项组件
│   │   ├── Modal.tsx         # 弹窗组件
│   │   ├── StockInForm.tsx   # 库存录入表单
│   │   ├── QuickWasteForm.tsx # 快速报损表单
│   │   ├── NewWasteForm.tsx  # 新增报损表单
│   │   └── SimpleChart.tsx   # 简单图表组件
│   ├── pages/               # 页面目录
│   │   ├── ExpiryAlertPage.tsx    # 临期提醒页
│   │   └── WasteDashboardPage.tsx # 报损看板页
│   ├── data/                # 数据目录
│   │   └── mockData.ts      # 模拟数据和工具函数
│   ├── types/               # 类型定义
│   │   └── index.ts         # TypeScript 类型
│   ├── App.tsx              # 应用主组件
│   ├── main.tsx             # 入口文件
│   └── index.css            # 全局样式
├── index.html               # HTML 模板
├── package.json             # 依赖配置
├── tsconfig.json            # TypeScript 配置
├── vite.config.ts           # Vite 配置
└── README.md                # 项目说明
```

## 🎯 核心业务逻辑

### 批次状态判定

- **过期 (Expired)**: 过期日期 ≤ 今天
- **紧急临期 (Critical)**: 过期日期 ≤ 2 天内
- **即将过期 (Warning)**: 过期日期 ≤ 7 天内
- **新鲜库存 (Fresh)**: 过期日期 > 7 天

### 报损原因分类

1. **🥛 临期变质**：原材料临期未使用完毕导致变质
2. **⚠️ 储存不当**：储存方式不当导致原材料损坏
3. **❌ 操作失误**：制作过程中的失误导致浪费
4. **📝 其他原因**：请在备注中详细说明

### 采购建议算法

采购建议基于以下因素计算：
- 当前库存数量
- 历史日均用量
- 库存可用天数

紧急程度：
- **高**: 可用天数 ≤ 5 天
- **中**: 可用天数 6-10 天
- **低**: 可用天数 > 10 天

## 📱 移动端体验

系统完全支持移动端：
- 响应式布局，自动适配屏幕尺寸
- 触摸友好的按钮和表单
- 水平滚动的导航标签
- 优化的表格和卡片展示

## 🎨 设计特点

### 颜色系统

- **红色 (#ef4444)**: 紧急状态、错误、报损
- **黄色 (#f59e0b)**: 警告状态
- **绿色 (#10b981)**: 成功、新鲜状态
- **蓝色 (#3b82f6)**: 主要操作、链接

### 视觉层次

- **状态卡片**: 左侧边框颜色标识批次状态
- **进度条**: 显示库存使用率
- **标签系统**: 清晰的分类和状态标识
- **统计卡片**: 大数字突出关键指标

## 🚀 快速开始

1. 启动应用后，首页默认为「临期提醒」页面
2. 查看顶部统计卡片了解当前临期情况
3. 在列表视图中查看所有库存批次
4. 切换到 FIFO 视图查看建议使用顺序
5. 点击「快速报损」按钮对临期材料进行报损
6. 点击「录入库存」按钮添加新的原材料
7. 切换到「报损看板」查看统计分析
8. 在看板中查看趋势图、原因分布、原料统计
9. 查看采购建议进行补货决策

## 📊 示例数据

系统内置了丰富的模拟数据：

### 原材料类型
- 全脂鲜牛奶 (保质期 7 天)
- 低脂鲜牛奶 (保质期 7 天)
- 阿拉比卡咖啡豆 (保质期 30 天)
- 罗布斯塔咖啡豆 (保质期 30 天)
- 意式拼配咖啡豆 (保质期 30 天)

### 库存批次
- 7 个不同状态的库存批次
- 包含紧急临期、即将过期、新鲜库存
- 覆盖鲜奶和咖啡豆两大类

### 报损记录
- 7 条历史报损记录
- 覆盖各种报损原因
- 近 7 天的趋势数据

### 采购建议
- 4 条采购建议
- 包含紧急和建议采购
- 基于日均用量计算

## 🔧 自定义配置

### 修改模拟数据

编辑 `src/data/mockData.ts` 文件：

```typescript
// 修改原材料
export const mockMaterials: Material[] = [
  {
    id: 'mat_1',
    name: '你的原材料名称',
    category: 'milk', // 'milk' | 'coffee_bean' | 'other'
    unit: 'L',
    unitPrice: 15.00,
    defaultShelfLifeDays: 7,
    createdAt: new Date('2026-04-01'),
  },
  // ...
];
```

### 修改样式

编辑 `src/index.css` 文件进行样式自定义。

## 📝 注意事项

1. 当前版本使用前端模拟数据，数据刷新后不会持久化
2. 实际生产环境建议配合后端 API 和数据库使用
3. 如需添加 Prisma + SQLite 后端，请参考以下扩展方案

## 🔄 扩展建议

### 添加 Prisma + SQLite 后端

1. 安装 Prisma：
```bash
npm install prisma @prisma/client
npx prisma init
```

2. 配置数据库连接：
```env
DATABASE_URL="file:./dev.db"
```

3. 创建数据模型：
```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Material {
  id                   String    @id @default(cuid())
  name                 String
  category             String    // 'milk' | 'coffee_bean' | 'other'
  unit                 String
  unitPrice            Float
  defaultShelfLifeDays Int
  createdAt            DateTime  @default(now())
  batches              InventoryBatch[]
}

model InventoryBatch {
  id              String       @id @default(cuid())
  materialId      String
  material        Material     @relation(fields: [materialId], references: [id])
  batchNumber     String       @unique
  quantity        Float
  remainingQuantity Float
  purchaseDate    DateTime
  expiryDate      DateTime
  unitPrice       Float
  status          String       // 'fresh' | 'warning' | 'critical' | 'expired'
  createdAt       DateTime     @default(now())
  wasteRecords    WasteRecord[]
}

model WasteRecord {
  id                 String       @id @default(cuid())
  batchId            String
  batch              InventoryBatch @relation(fields: [batchId], references: [id])
  materialId         String
  quantity           Float
  unitPrice          Float
  totalCost          Float
  reason             String       // 'overripe' | 'spoiled' | 'mistake' | 'other'
  reasonDescription  String?
  wasteDate          DateTime
  createdAt          DateTime     @default(now())
}
```

4. 运行迁移：
```bash
npx prisma migrate dev --name init
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**享受高效的咖啡厅库存管理吧！** ☕️
