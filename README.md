# 游泳馆水质监测与滤芯更换记录系统

一个基于 SolidStart + TypeScript + Prisma + PostgreSQL 的全栈应用，用于监测游泳馆水质参数和管理滤芯更换维保计划。

## 业务背景

水质状态和滤芯寿命不能靠人工估算，需要数字化管理：
- **水质监测**：实时监控 pH 值、余氯、水温、浊度、TDS、ORP 等关键参数
- **滤芯管理**：精确追踪滤芯寿命，预测更换时间
- **维保计划**：系统化管理日常维护任务
- **告警机制**：异常情况及时预警

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| SolidStart | 2.0.0-alpha.2 | 全栈框架（SSR/SSG） |
| Solid.js | 1.9.5 | 响应式 UI 框架 |
| TypeScript | - | 类型安全的 JavaScript |
| Prisma | 7.8.0 | 下一代 ORM |
| PostgreSQL | - | 关系型数据库 |
| Chart.js | 4.5.1 | 时间序列图表 |
| solid-chartjs | 1.3.11 | Chart.js Solid 封装 |
| date-fns | 4.1.0 | 日期处理工具库 |
| Vite | 7.0.0 | 构建工具 |

## 功能特性

### 页面 1：水质参数录入与传感器曲线页

- **多指标曲线展示**：支持 6 个水质参数的时间序列图表
  - pH 值（6.5-8.5 正常范围）
  - 余氯（0.3-0.5 mg/L 正常范围）
  - 水温（25-28 °C 正常范围）
  - 浊度（< 5 NTU 正常范围）
  - 总溶解固体（TDS，100-500 ppm）
  - 氧化还原电位（ORP，650-750 mV）

- **时间范围切换**：1小时、6小时、12小时、24小时、7天、30天
- **达标阈值标记**：图表中显示阈值线，超出范围自动标记
- **异常说明**：异常读数列表展示，点击查看详情

### 页面 2：维保计划表与滤芯剩余寿命预估页

- **日历计划视图**：月历形式展示维保计划
- **维保记录管理**：历史操作记录查询
- **滤芯寿命进度**：可视化展示剩余寿命百分比
- **告警列表**：系统告警集中管理（支持确认/解决操作）

### 技术亮点

- **图表性能优化**：使用 Chart.js 优化渲染性能
- **时间序列展示**：支持中文日期格式化，多时间粒度
- **仪表盘摘要卡**：关键指标一目了然
- **复杂后台布局**：响应式设计，支持桌面端和移动端
- **状态管理**：所有页面都有 loading/empty/error 三种状态
- **组件化架构**：高度模块化的组件设计

## 项目结构

```
swim-club-water-quality-maintenance/
├── prisma/
│   ├── schema.prisma          # 数据模型定义（7个模型，4个枚举）
│   └── seed.ts                # 示例数据种子脚本
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   └── TimeSeriesChart.tsx  # 时间序列图表组件
│   │   ├── dashboard/
│   │   │   └── SummaryCard.tsx      # 摘要卡组件
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx          # 侧边栏导航
│   │   │   ├── Header.tsx           # 顶部导航
│   │   │   └── Layout.tsx           # 主布局组件
│   │   └── ui/
│   │       ├── Loading.tsx          # 加载状态组件
│   │       ├── Empty.tsx            # 空状态组件
│   │       └── Error.tsx            # 错误状态组件
│   ├── lib/
│   │   ├── utils.ts           # 工具函数库
│   │   └── mockData.ts        # 模拟数据服务
│   ├── routes/
│   │   ├── index.tsx          # 仪表盘页面
│   │   ├── water-quality.tsx  # 水质监测页面
│   │   ├── maintenance.tsx    # 维保计划页面
│   │   ├── about.tsx          # 关于页面
│   │   └── [...404].tsx       # 404页面
│   ├── app.tsx                # 应用入口
│   ├── app.css                # 全局样式系统
│   ├── entry-client.tsx       # 客户端入口
│   ├── entry-server.tsx       # 服务端入口
│   └── global.d.ts            # 全局类型定义
├── .env                       # 环境变量配置
├── .gitignore
├── package.json
├── prisma.config.ts
├── tsconfig.json
└── vite.config.ts
```

## 数据模型

### 枚举类型

| 枚举 | 值 | 说明 |
|------|-----|------|
| `ParameterType` | PH, TURBIDITY, CHLORINE, TEMPERATURE, TDS, ORP | 水质参数类型 |
| `MaintenanceType` | FILTER_REPLACEMENT, FILTER_CLEANING, WATER_TEST, CHEMICAL_ADDITION, EQUIPMENT_INSPECTION | 维保类型 |
| `AlertSeverity` | INFO, WARNING, CRITICAL | 告警严重程度 |
| `AlertStatus` | OPEN, ACKNOWLEDGED, RESOLVED | 告警状态 |

### 数据模型

1. **Pool** - 游泳池
2. **WaterSensor** - 水质传感器
3. **WaterReading** - 水质读数
4. **Filter** - 滤芯
5. **MaintenancePlan** - 维保计划
6. **MaintenanceRecord** - 维保记录
7. **Alert** - 告警

## 快速开始

### 前置要求

- Node.js >= 22
- PostgreSQL 数据库
- pnpm 或 npm

### 安装步骤

1. **安装依赖**

```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install
```

2. **配置数据库**

确保 PostgreSQL 服务已启动，创建数据库：

```sql
CREATE DATABASE swim_club_water_quality;
```

修改 `.env` 文件中的数据库连接字符串：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/swim_club_water_quality?schema=public"
```

3. **初始化数据库**

```bash
# 生成 Prisma Client
pnpm run prisma:generate

# 执行数据库迁移
pnpm run prisma:migrate --name init

# 填充示例数据
pnpm run db:seed
```

4. **启动开发服务器**

```bash
pnpm run dev
```

访问 http://localhost:3000

### 常用命令

| 命令 | 说明 |
|------|------|
| `pnpm run dev` | 启动开发服务器 |
| `pnpm run build` | 构建生产版本 |
| `pnpm run start` | 启动生产服务器 |
| `pnpm run preview` | 预览构建结果 |
| `pnpm run prisma:generate` | 生成 Prisma Client |
| `pnpm run prisma:migrate` | 执行数据库迁移 |
| `pnpm run prisma:studio` | 打开 Prisma Studio（数据库可视化工具） |
| `pnpm run db:seed` | 填充示例数据 |

## 示例数据

项目包含完整的示例数据种子脚本，运行 `pnpm run db:seed` 后会生成：

- **1 个游泳池**（主泳池，容量 200 立方米）
- **6 个水质传感器**（pH、余氯、水温、浊度、TDS、ORP）
- **过去 7 天的水质读数**（每小时一个读数，包含正常和异常数据）
- **3 个滤芯**（不同状态：正常/需要关注/即将到期）
- **4 个维保计划**（包含已完成和待执行的计划）
- **4 个维保记录**（历史操作记录）
- **4 个系统告警**（不同严重程度的告警）

## 样式系统

项目使用 CSS 变量系统实现主题化：

```css
:root {
  /* 主色调 */
  --primary-color: #3b82f6;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  
  /* 中性色 */
  --text-primary: #111827;
  --text-secondary: #4b5563;
  --text-tertiary: #9ca3af;
  
  /* 背景色 */
  --bg-primary: #f9fafb;
  --bg-secondary: #ffffff;
  --bg-tertiary: #f3f4f6;
  
  /* 边框和分割线 */
  --border-color: #e5e7eb;
  --divider-color: #f3f4f6;
  
  /* 间距 */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  
  /* 圆角 */
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  
  /* 阴影 */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}
```

## 响应式断点

| 断点 | 宽度 | 设备类型 |
|------|------|----------|
| 桌面端 | > 1024px | 完整侧边栏 + 主内容区 |
| 平板 | 768px - 1024px | 紧凑布局 |
| 移动端 | < 768px | 底部导航 + 单列布局 |

## 状态组件

所有页面都包含完整的状态管理：

### Loading 状态

```tsx
<Loading variant="spinner" size="lg" />
<Loading variant="dots" text="加载中..." />
```

### Empty 状态

```tsx
<Empty 
  variant="table" 
  title="暂无数据" 
  description="添加第一条记录开始使用" 
/>
<Empty variant="chart" />
<Empty variant="calendar" />
```

### Error 状态

```tsx
<Error 
  variant="page" 
  message="加载失败" 
  retry={handleRetry} 
/>
<Error variant="inline" />
```

## 开发指南

### 添加新的水质参数

1. 在 `prisma/schema.prisma` 的 `ParameterType` 枚举中添加新值
2. 更新 `src/lib/mockData.ts` 中的传感器配置
3. 在 `src/routes/water-quality.tsx` 中添加参数 UI

### 添加新的维保类型

1. 在 `prisma/schema.prisma` 的 `MaintenanceType` 枚举中添加新值
2. 更新 `src/lib/utils.ts` 中的状态映射函数

## 部署

### 构建生产版本

```bash
pnpm run build
```

### 启动生产服务器

```bash
pnpm run start
```

### 环境变量

```env
# 数据库连接
DATABASE_URL="postgresql://user:password@host:5432/database"

# 应用环境
NODE_ENV="production"
PORT=3000
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request。
