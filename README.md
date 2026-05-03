# Farm CSA - 社区支持农业蔬菜箱采摘与配送系统

一个基于 Vite + Vue 3 + TypeScript + Dexie + IndexedDB 的前端全栈 CSA 蔬菜箱采摘与配送管理系统。

## 技术栈

- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **语言**: TypeScript
- **本地数据库**: Dexie.js (IndexedDB ORM)
- **路由**: Vue Router 4

## 功能特性

### 页面1: 本周采摘计划与蔬菜箱配置页

- **作物成熟度管理**: 实时监控各类蔬菜的成熟状态（未成熟/成熟中/可采摘/过熟）
- **箱型模板**: 管理不同规格的蔬菜箱模板（基础箱/家庭箱/豪华箱）
- **替换规则**: 当某种蔬菜缺货时的替代方案
- **打包数量统计**: 实时显示本周装箱进度
- **缺货提醒**: 当某种蔬菜产量不足时的警报提示

### 页面2: 会员配送路线与签收反馈页

- **路线分组**: 按配送路线分组显示会员配送单
- **配送状态管理**: 待配送/配送中/已签收/配送失败四种状态
- **签收确认**: 支持移动端签收确认操作
- **签收照片占位**: 预留签收照片上传占位区域
- **反馈标签**: 预设反馈标签系统
- **满意度统计**: 实时统计会员满意度评分

### 系统特性

- **本地数据库持久化: 使用 IndexedDB 实现数据本地存储
- **离线可用: 无需后端服务器，纯前端应用
- **响应式设计**: 支持桌面端和移动端
- **示例数据**: 内置丰富的示例数据
- **状态管理**: Loading/Empty/Error 三种状态组件

## 项目结构

```
farm-csa-harvest-delivery/
├── src/
│   ├── components/          # 通用组件
│   │   ├── Loading.vue    # 加载状态组件
│   │   ├── Empty.vue      # 空状态组件
│   │   └── Error.vue      # 错误状态组件
│   ├── db/
│   │   └── index.ts       # Dexie 数据库配置与示例数据
│   ├── router/
│   │   └── index.ts       # Vue Router 路由配置
│   ├── types/
│   │   └── index.ts       # TypeScript 类型定义
│   ├── views/
│   │   ├── HarvestPlan.vue    # 采摘计划页面
│   │   └── DeliveryRoute.vue # 配送路线页面
│   ├── App.vue            # 根组件
│   ├── main.ts            # 应用入口
│   └── vite-env.d.ts       # Vite 环境类型定义
├── index.html             # HTML 入口
├── package.json          # 项目依赖配置
├── tsconfig.json       # TypeScript 配置
├── tsconfig.node.json # TypeScript Node 配置
└── vite.config.ts   # Vite 配置
```

## 数据模型

### 核心数据实体

- **Crop (作物)**: 蔬菜名称、品种、成熟度、预估产量、实际产量

- **BoxTemplate (箱型模板)**: 箱型名称、大小、价格、默认包含的蔬菜列表

- **ReplacementRule (替换规则)**: 原蔬菜、替换蔬菜、优先级、有效期

- **HarvestBatch (采摘批次)**: 周数、年份、开始/结束日期、状态、总装箱数

- **Member (会员)**: 姓名、电话、地址、订阅的箱型、配送路线

- **Route (路线)**: 路线名称、描述、颜色标识、司机、预计配送时间

- **Delivery (配送单)**: 关联批次、会员、路线、实际配送物品、状态、签收时间、反馈

- **OutOfStockAlert (缺货提醒)**: 关联作物、需要数量、可用数量、状态

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用说明

### 首次运行

应用首次启动时会自动初始化示例数据，包括：

- 8 种不同成熟度的蔬菜作物
- 3 种箱型模板（基础箱、家庭箱、豪华箱）
- 2 条蔬菜替换规则
- 15 位会员信息
- 3 条配送路线（东线、西线、南线）
- 15 个配送单（包含不同配送状态和反馈）
- 1 个缺货提醒示例

### 数据持久化

所有数据存储在浏览器的 IndexedDB 中，刷新页面或关闭浏览器后数据不会丢失。

### 页面导航

- **采摘计划页面**: `/harvest` 或点击导航栏的"采摘计划"按钮
- **配送路线页面**: `/delivery` 或点击导航栏的"配送路线"按钮

## 设计特点

### 视觉设计

- **自然清新色调**: 使用绿色为主色调，配合柔和的渐变背景
- **卡片式布局**: 信息模块化展示
- **响应式适配**: 桌面端双栏布局，移动端单列布局
- **状态颜色编码**: 不同状态使用不同颜色标识（绿色可采摘、黄色成熟中、红色过熟等）

### 移动端适配

- 响应式布局，适配各种屏幕尺寸
- 触摸友好的按钮和交互元素
- 优化的移动端导航栏

## 开发指南

### 添加新的数据

在 `src/db/index.ts` 中的 `initializeSampleData` 函数可以修改示例数据。

### 数据库操作

使用 Dexie.js 进行数据库操作示例：

```typescript
import { db } from './db';

// 添加新作物
await db.crops.add({
  name: '新蔬菜',
  variety: '品种名称',
  maturity: 'ready',
  estimatedYield: 100,
  actualYield: 0,
  unit: 'kg'
});

// 查询所有作物
const crops = await db.crops.orderBy('name').toArray();

// 更新数据
await db.crops.update(1, { actualYield: 50 });

// 删除数据
await db.crops.delete(1);
```

### 状态组件使用

```vue
<template>
  <!-- Loading 组件 -->
<Loading text="正在加载数据..." />

<!-- Empty 组件 -->
<Empty 
  title="暂无数据" 
  description="还没有添加任何内容"
>
  <template #action>
    <button>添加数据</button>
  </template>
</Empty>

<!-- Error 组件 -->
<Error 
  title="加载失败" 
  message="请检查网络连接后重试"
  details="详细错误信息（可选）"
>
  <template #action>
    <button @click="retry">重试</button>
  </template>
</Error>
</template>

<script setup>
import Loading from './components/Loading.vue';
import Empty from './components/Empty.vue';
import Error from './components/Error.vue';
</script>
```

## 浏览器兼容性

- Chrome 现代浏览器（Chrome 60+, Firefox 55+, Safari 11+, Edge 79+）
- 支持 IndexedDB API

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

---

**注意**: 这是一个纯前端应用，数据存储在本地浏览器的 IndexedDB 中。清除浏览器数据会导致数据丢失。如需长期持久化存储，请考虑接入后端服务。
