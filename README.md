# 模具厂领料单据电子化与损耗监控系统

基于 Nuxt 3 + TypeScript + Prisma + PostgreSQL 的全栈工业级领料管理系统。

## 项目概述

该系统解决传统模具厂纸质领料单效率低、月底盘点误差大的痛点，实现：
- **领料单据电子化**：扫码快速录入，BOM 关联，数量实时校验
- **损耗监控数字化**：多维度损耗分析，呆滞料预警，异常行为标记

## 技术栈

- **前端框架**: Nuxt 3 (Vue 3)
- **编程语言**: TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **图表库**: Chart.js
- **工具库**: Day.js, VueUse

## 功能特性

### 页面1: 领料清单扫码申请页

- **扫码录入**: 支持条码扫描快速识别物料，自动填充物料信息
- **BOM 关联**: 可关联产品 BOM 清单，自动加载所需物料
- **数量校验**: 实时校验库存，库存不足时高亮提示
- **状态管理**: 完整的审批流转（草稿 → 待审批 → 批准 → 进行中 → 完成）
- **异常备注**: 支持异常情况备注，拒绝需填写原因
- **高性能表格**: 支持分页、排序、筛选、多选

### 页面2: 物料损耗比例分析与呆滞料看板

- **损耗图表**: 折线图/柱状图展示物料损耗趋势，饼图展示损耗分布
- **时间筛选**: 支持快速时间范围选择（今天/近7天/近30天/本月/上月）及自定义范围
- **员工维度**: 按员工/部门分析损耗率，识别高损耗人员
- **异常标记**: 自动标记高损耗、频繁领料、超额申请等异常行为
- **呆滞料看板**: 展示超期未使用物料，按分类统计库存价值
- **图表联动**: 点击物料可查看详细损耗趋势

### 通用特性

- **Loading 状态**: 所有数据加载均有加载动画
- **Empty 状态**: 无数据时友好提示
- **Error 状态**: 错误处理与重试机制
- **Toast 提示**: 操作结果即时反馈
- **响应式设计**: 适配不同屏幕尺寸

## 项目结构

```
mold-factory-material-loss-watch/
├── app/
│   ├── components/              # 通用组件
│   │   ├── AppLoading.vue      # 加载状态组件
│   │   ├── AppEmpty.vue        # 空状态组件
│   │   ├── AppError.vue        # 错误状态组件
│   │   ├── StatusBadge.vue     # 状态标签组件
│   │   ├── DataTable.vue       # 高性能数据表格
│   │   ├── BarcodeScanner.vue  # 条码扫描器
│   │   └── ChartWrapper.vue    # 图表包装器
│   ├── composables/             # 组合式函数
│   │   └── useApi.ts            # API 调用封装
│   ├── pages/                   # 页面
│   │   ├── pickups/
│   │   │   └── index.vue        # 领料申请页
│   │   └── analytics/
│   │       └── index.vue        # 损耗分析页
│   ├── types/                   # 类型定义
│   │   └── index.ts
│   └── app.vue                  # 应用入口
├── server/
│   ├── api/                     # API 路由
│   │   ├── materials/           # 物料相关 API
│   │   ├── employees/           # 员工相关 API
│   │   ├── boms/                # BOM 相关 API
│   │   ├── pickups/             # 领料单相关 API
│   │   └── analytics/           # 分析相关 API
│   └── utils/
│       └── prisma.ts            # Prisma 客户端
├── prisma/
│   ├── schema.prisma            # 数据模型
│   └── seed.ts                  # 种子数据
├── nuxt.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## 数据模型

### 核心模型

- **Employee (员工)**: 员工信息，部门关联
- **Material (物料)**: 物料信息，库存状态，条码
- **BOM (物料清单)**: 产品物料清单
- **BOMItem (BOM明细)**: BOM 与物料的关联
- **PickupOrder (领料单)**: 领料单主表，状态流转
- **PickupItem (领料明细)**: 领料单物料明细
- **InventoryLog (库存日志)**: 库存变动记录
- **AuditLog (审计日志)**: 操作审计追踪
- **UnusualRecord (异常记录)**: 异常行为记录

### 状态枚举

- **PickupStatus**: 领料单状态
  - DRAFT (草稿)
  - PENDING_APPROVAL (待审批)
  - APPROVED (已批准)
  - REJECTED (已拒绝)
  - IN_PROGRESS (进行中)
  - COMPLETED (已完成)
  - CANCELLED (已取消)

- **MaterialStatus**: 物料状态
  - IN_STOCK (库存充足)
  - LOW_STOCK (库存不足)
  - OUT_OF_STOCK (缺货)

## 快速开始

### 前置要求

- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm 或 pnpm

### 安装步骤

1. **安装依赖**

```bash
npm install
```

2. **配置数据库**

复制环境变量示例文件：

```bash
cp .env.example .env
```

修改 `.env` 中的数据库连接字符串：

```env
DATABASE_URL="postgresql://用户名:密码@localhost:5432/mold_factory?schema=public"
```

确保 PostgreSQL 已创建数据库：

```sql
CREATE DATABASE mold_factory;
```

3. **同步数据库结构**

```bash
npm run prisma:push
```

4. **生成 Prisma 客户端**

```bash
npm run prisma:generate
```

5. **导入示例数据**

```bash
npm run prisma:seed
```

或者一键执行：

```bash
npm run db:setup
```

6. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000

### 可用脚本

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产版本
npm run prisma:generate  # 生成 Prisma 客户端
npm run prisma:push      # 同步数据库结构
npm run prisma:studio    # 打开 Prisma Studio
npm run prisma:seed      # 导入种子数据
npm run db:setup         # 一键设置数据库（push + generate + seed）
```

## API 接口

### 物料相关

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/materials | 获取物料列表，支持筛选搜索 |
| GET | /api/materials/:id | 获取物料详情 |
| GET | /api/materials/barcode/:barcode | 通过条码获取物料 |

### 员工相关

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/employees | 获取员工列表 |

### BOM 相关

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/boms | 获取 BOM 列表 |
| GET | /api/boms/:id | 获取 BOM 详情（含物料） |

### 领料单相关

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/pickups | 获取领料单列表（分页） |
| GET | /api/pickups/:id | 获取领料单详情 |
| POST | /api/pickups | 创建领料单 |
| PUT | /api/pickups/:id/status | 更新领料单状态 |

### 分析相关

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/analytics/material-loss | 物料损耗分析 |
| GET | /api/analytics/employee-loss | 员工损耗分析 |
| GET | /api/analytics/dead-stock | 呆滞料分析 |

## 示例数据

种子数据包含：

- **8 个员工**: 涵盖生产、加工、质检、仓储、维修等部门
- **20 种物料**: 模具钢、不锈钢、铝合金、铜材、塑料、刀具、量具、耗材等分类
- **4 个 BOM**: 汽车保险杠模具、家电外壳模具、电子精密零件、塑料配件成型
- **35 张领料单**: 各种状态（草稿、待审批、批准、进行中、完成、拒绝）
- **8 条异常记录**: 高损耗、频繁领料、超额申请、低库存预警

## 状态流转说明

领料单状态流转规则：

```
草稿(DRAFT) → 待审批(PENDING_APPROVAL) → 批准(APPROVED) → 进行中(IN_PROGRESS) → 完成(COMPLETED)
     ↓                   ↓                      ↓
  取消(CANCELLED)    拒绝(REJECTED)        取消(CANCELLED)
```

- **草稿**: 可编辑，可提交审批或取消
- **待审批**: 可批准或拒绝（需填写原因）
- **批准**: 可开始执行或取消
- **进行中**: 可完成
- **完成/拒绝/取消**: 终态，不可修改

## 设计亮点

### 工业后台信息密度

- 紧凑的表格设计，高信息密度
- 状态标签颜色区分，快速识别
- 操作按钮最小化，减少视觉噪音
- 关键数据高亮（损耗率、库存不足）

### 扫码录入体验

- 自动聚焦输入框，扫码即输入
- 最近扫描历史，快速复用
- 扫码后预览物料详情，确认后添加
- 支持手动输入条码

### 图表联动

- 折线图/柱状图切换
- 点击数据项查看详情
- 时间范围筛选联动更新所有图表
- 损耗分布饼图直观展示占比

### 审批状态流转

- 清晰的状态流转图
- 操作按钮根据当前状态动态显示
- 拒绝操作强制填写原因
- 操作记录留痕（审计日志）

### 复杂表格性能

- 虚拟滚动（大数据友好）
- 分页加载，减少渲染压力
- 列宽可配置，灵活布局
- 排序、筛选前端处理，快速响应

## 许可证

MIT License

## 支持

如有问题请提交 Issue。
