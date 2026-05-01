# 🐰 实验室小白兔称重记录与饲料配比助手

一个基于 SvelteKit 的全栈实验室兔子管理系统，帮助实验人员记录每只兔子的体重变化并自动生成喂养剂量。

## 技术栈

- **前端框架**: SvelteKit 2.0 + Svelte 5
- **语言**: TypeScript
- **数据层**: Prisma ORM + SQLite
- **图表**: Chart.js
- **样式**: 原生 CSS (响应式设计)

## 功能特性

### 📊 页面1：体重曲线记录页

- **个体切换**: 通过列表快速切换查看不同兔子的数据
- **曲线图**: 使用 Chart.js 展示体重变化趋势，支持交互
- **异常波动标记**: 自动检测并标记体重异常波动（骤增/骤降）
- **批量录入**: 支持一次录入多只兔子的体重数据
- **分组筛选**: 按实验组筛选查看
- **档案卡**: 显示每只兔子的详细信息和体重统计

### 💊 页面2：药剂量自动生成表

- **每日剂量计算**: 基于体重自动计算每种药物的剂量
- **饲料余量**: 实时显示各饲料的库存情况
- **采购提醒**: 库存低于阈值时自动提醒（紧急/预警两级）
- **导出功能**: 支持 CSV 格式导出药剂量表
- **药物配置**: 显示当前使用的药物配置和剂量标准

### ✨ 通用特性

- **完整的状态管理**: Loading / Empty / Error 三种状态组件
- **响应式布局**: 完美适配桌面端和移动端
- **示例数据**: 内置 5 只兔子、30 天体重记录、3 种药物、3 种饲料的完整示例数据
- **高性能表格**: 支持大数据量滚动渲染

## 项目结构

```
src/
├── app.css                          # 全局样式
├── app.d.ts                         # 类型定义
├── lib/
│   ├── components/                  # 通用组件
│   │   ├── BatchEntryModal.svelte   # 批量录入模态框
│   │   ├── EmptyState.svelte        # 空状态组件
│   │   ├── ErrorState.svelte        # 错误状态组件
│   │   ├── LoadingState.svelte      # 加载状态组件
│   │   ├── ProfileCard.svelte       # 档案卡组件
│   │   ├── StatsCard.svelte         # 统计卡片组件
│   │   └── WeightChart.svelte       # 体重图表组件
│   ├── data-service.ts              # 数据服务层
│   ├── mock-data.ts                 # 示例数据
│   ├── prisma.ts                    # Prisma 客户端
│   └── types.ts                     # 类型定义
└── routes/
    ├── +layout.svelte               # 布局组件
    ├── +page.server.ts              # 首页数据加载
    ├── +page.svelte                 # 首页（体重记录）
    ├── dosage/
    │   ├── +page.server.ts          # 药剂量页数据加载
    │   └── +page.svelte             # 药剂量页
    └── api/                          # API 路由
        ├── rabbits/
        │   ├── +server.ts
        │   └── [id]/
        │       ├── +server.ts
        │       ├── chart/+server.ts
        │       └── records/+server.ts
        ├── weight-records/
        │   ├── +server.ts
        │   └── batch/+server.ts
        ├── dosages/
        │   ├── +server.ts
        │   └── export/+server.ts
        ├── feed-alerts/+server.ts
        ├── feed-inventory/+server.ts
        └── medications/+server.ts
```

## 数据模型

### Rabbit (兔子)
```
id, identifier, name, groupName, birthDate, status, notes
```

### WeightRecord (体重记录)
```
id, rabbitId, weight, recordDate, isAbnormal, abnormalReason, notes
```

### Medication (药物配置)
```
id, name, dosagePerKg, unit, isActive, notes
```

### FeedInventory (饲料库存)
```
id, name, quantity, unit, minThreshold, lastUpdated
```

## 安装与运行

### 1. 安装依赖

```bash
npm install
```

### 2. 数据库设置（可选）

本项目使用 Mock 数据服务进行演示，无需配置数据库即可运行。

如需使用真实的 Prisma + SQLite：

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 即可查看应用。

### 4. 构建生产版本

```bash
npm run build
npm run preview
```

## 使用说明

### 体重记录页

1. **选择分组**: 使用顶部下拉框按实验组筛选兔子
2. **查看详情**: 点击「查看详情」按钮查看某只兔子的详细信息
3. **查看图表**: 在详情区域查看体重变化曲线图，点击异常点可查看原因
4. **批量录入**: 点击「批量录入」按钮，一次录入多只兔子的体重

### 药剂量生成页

1. **查看剂量表**: 查看每只兔子根据体重计算出的每日药剂量
2. **查看库存**: 查看各种饲料的当前库存和状态
3. **采购提醒**: 顶部会显示紧急的采购提醒（红色边框）
4. **导出数据**: 点击「导出 CSV」按钮下载药剂量表

### 状态说明

- **正常记录**: 绿色标签，体重波动在合理范围内
- **异常记录**: 红色标签，体重骤增/骤降超过阈值
- **紧急库存**: 红色标签，库存严重不足，需立即采购
- **预警库存**: 黄色标签，库存即将耗尽，建议采购

## 示例数据说明

系统内置以下示例数据：

### 兔子 (5只)

| 编号 | 名称 | 分组 | 状态 |
|------|------|------|------|
| RAB-001 | 小白 | 对照组 | 健康 |
| RAB-002 | 大白 | 对照组 | 健康 |
| RAB-003 | 灰灰 | 实验组A | 观察中 |
| RAB-004 | 兔兔 | 实验组A | 健康 |
| RAB-005 | 小灰 | 实验组B | 健康 |

### 药物配置 (3种)

| 药物名称 | 每公斤剂量 | 单位 |
|----------|------------|------|
| 阿莫西林 | 10 | mg/kg |
| 恩诺沙星 | 5 | mg/kg |
| 复合维生素B | 0.5 | mg/kg |

### 饲料库存 (3种)

| 饲料名称 | 当前库存 | 单位 | 状态 |
|----------|----------|------|------|
| 标准饲料 | 2500 | g | 正常 |
| 高蛋白饲料 | 800 | g | 预警 |
| 低脂饲料 | 200 | g | 紧急 |

## 开发指南

### 类型检查

```bash
npm run check
```

### 代码格式化

```bash
npm run format
```

### 代码检查

```bash
npm run lint
```

## 注意事项

1. 当前版本使用 Mock 数据服务，数据存储在内存中，重启服务后会重置
2. 如需持久化存储，需配置 Prisma 并使用真实数据库
3. Chart.js 通过动态加载 script 标签引入，无需额外配置
4. 响应式设计已适配移动端，但部分复杂图表在小屏幕上可能需要横向滚动

## 许可证

MIT License
