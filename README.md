# 仓储货位管理与扫码出入库系统

基于 SvelteKit + TypeScript + Prisma + SQLite 构建的小型仓储管理系统，解决货位混乱导致找货慢、出入库记录不可溯源的问题。

## 功能特性

### 页面1: 货位可视化地图与库存分布页
- **货位网格图**: 以表格形式可视化展示所有货位，行用字母(A-E)、列用数字(01-06)标识
- **区域筛选**: 支持按区域筛选货位（A区电子元件、B区机械设备、C区包装材料）
- **占用率热力色**: 根据货位占用率显示不同颜色（空闲→绿色→黄色→橙色→红色）
- **单格详情抽屉**: 点击货位可查看详细信息，包括当前库存、占用率、容量等
- **货位编辑**: 支持编辑货位名称、容量、所属区域

### 页面2: 扫码出入库操作台与流水记录页
- **条码检索**: 输入条码后自动检索产品信息
- **数量录入**: 支持输入出入库数量
- **操作人记录**: 记录操作人姓名
- **异常标记**: 支持将操作标记为异常状态
- **历史流水筛选**: 支持按操作类型、状态、操作人、条码筛选流水记录
- **键盘优先交互**:
  - Enter 确认条码/货位输入
  - Esc 重置表单
  - Ctrl+Enter 确认操作
- **流水表格虚拟滚动**: 处理大量流水记录时的性能优化
- **高频操作防误触**: 明确的确认按钮，状态提示，表单验证

## 技术栈

- **前端框架**: SvelteKit 2.x
- **语言**: TypeScript
- **ORM**: Prisma 5.x
- **数据库**: SQLite
- **样式**: 内联 CSS (类名兼容 Tailwind 语义)

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
# 生成 Prisma 客户端
npm run db:generate

# 创建数据库表
npm run db:push

# 填充示例数据
npm run db:seed
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
npm run preview
```

## 项目结构

```
warehouse-slot-scan-inout/
├── prisma/
│   ├── schema.prisma    # 数据模型定义
│   ├── seed.ts          # 种子数据脚本
│   └── dev.db           # SQLite 数据库文件
├── src/
│   ├── lib/
│   │   ├── components/  # 通用组件
│   │   │   ├── LoadingState.svelte    # 加载状态组件
│   │   │   ├── EmptyState.svelte      # 空状态组件
│   │   │   ├── ErrorState.svelte      # 错误状态组件
│   │   │   ├── SlotDetailDrawer.svelte # 货位详情抽屉
│   │   │   └── VirtualTable.svelte    # 虚拟滚动表格
│   │   ├── server/
│   │   │   └── prisma.ts    # Prisma 客户端实例
│   │   ├── stores/           # Svelte 状态管理
│   │   │   └── index.ts
│   │   ├── types/            # TypeScript 类型定义
│   │   │   └── index.ts
│   │   └── utils/            # 工具函数
│   │       └── index.ts
│   ├── routes/
│   │   ├── api/              # API 路由
│   │   │   ├── zones/
│   │   │   ├── slots/
│   │   │   ├── products/
│   │   │   ├── inventories/
│   │   │   └── transactions/
│   │   ├── scan/             # 扫码出入库页面
│   │   ├── +layout.svelte    # 全局布局
│   │   └── +page.svelte      # 货位地图页面
│   └── app.d.ts              # 全局类型声明
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

## 数据模型

### Zone (区域)
- `id`: UUID
- `name`: 区域名称
- `code`: 区域代码
- `color`: 标识颜色

### Slot (货位)
- `id`: UUID
- `code`: 货位编码 (如 A-01)
- `name`: 货位名称
- `row`: 行号
- `col`: 列号
- `capacity`: 容量
- `zoneId`: 所属区域

### Product (产品)
- `id`: UUID
- `barcode`: 条码
- `name`: 产品名称
- `description`: 描述
- `unit`: 单位

### Inventory (库存)
- `id`: UUID
- `slotId`: 货位ID
- `productId`: 产品ID
- `quantity`: 数量

### Transaction (交易记录)
- `id`: UUID
- `type`: 类型 (IN/OUT)
- `barcode`: 产品条码
- `productName`: 产品名称
- `slotCode`: 货位编码
- `quantity`: 数量
- `operator`: 操作人
- `status`: 状态 (NORMAL/ABNORMAL)
- `remark`: 备注

## 示例数据

种子数据包含：
- **区域**: 3 个 (A区、B区、C区)
- **货位**: 30 个 (5行 × 6列)
- **产品**: 8 个 (电阻器、电容器、LED、电机、轴承、纸箱、气泡膜、胶带)
- **库存**: 8 条记录
- **交易**: 5 条记录 (3条入库、2条出库)

### 测试条码
- PRD001 - 电阻器 100Ω
- PRD002 - 电容器 10μF
- PRD003 - LED灯珠 5mm
- PRD004 - 电机 M-100

### 测试货位编码
- A-01, A-02, A-03, A-04, A-05, A-06
- B-01, B-02, B-03, B-04, B-05, B-06
- C-01, C-02, C-03, C-04, C-05, C-06

## 状态设计

### Loading 状态
- 所有数据加载过程中显示加载动画
- 包含加载提示文字

### Empty 状态
- 无数据时显示空状态图标和提示文字
- 提供上下文相关的说明

### Error 状态
- 操作失败时显示错误提示
- 支持重试按钮

## 虚拟滚动实现

流水表格使用虚拟滚动技术：
- 只渲染可视区域内的行
- 支持自定义行高和预渲染数量
- 大幅提升大数据量时的性能

## 键盘快捷键

| 快捷键 | 功能 |
|--------|------|
| Enter | 在条码/货位输入框中确认 |
| Esc | 重置表单 |
| Ctrl + Enter | 确认出入库操作 |

## License

MIT
