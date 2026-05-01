# CNC 刀具寿命监测系统

一个面向小型机械加工厂的刀具寿命与更换预警系统，帮助企业避免刀具过早或过晚更换带来的损失。

## 技术栈

- **前端框架**: React Router 7 (原 Remix)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **图表**: Recharts
- **日期处理**: date-fns

## 功能特性

### 页面1: 刀具切割时长累计监测页

- **设备列表**: 显示所有机床的状态概览，包括运行中、待机、维护中、离线状态
- **刀具寿命进度**: 以卡片形式展示每把刀具的使用进度、剩余寿命、状态指示
- **实时计时卡**: 显示当前正在进行的加工任务，实时计时功能
- **更换记录**: 展示刀具更换历史，包括更换原因、操作员、时间等信息

### 页面2: 机床开机率与损耗统计看板

- **趋势图**: 展示开机率趋势、刀具使用寿命分布
- **预警列表**: 实时显示待处理预警，按严重程度排序
- **备件出库关联**: 显示备件库存状态，与预警关联展示
- **时间范围筛选**: 支持按时间范围筛选数据（7天、14天、30天、90天）

### 工业监控风格设计

- 深色工业主题配色
- 状态指示灯（脉冲动画）
- 数字时钟显示
- 发光边框效果（临界状态高亮）
- 仪表盘布局风格

### 状态处理

- **Loading 状态**: 骨架屏加载动画
- **Empty 状态**: 空数据友好提示
- **Error 状态**: 错误处理和重试机制

## 数据模型

### 核心实体

- **Machine (机床)**: 设备基本信息、状态、刀具关联
- **Tool (刀具)**: 刀具信息、寿命追踪、状态管理
- **Operation (加工记录)**: 加工任务、计时、工件关联
- **Alert (预警)**: 预警消息、严重程度、处理状态
- **ToolChangeRecord (更换记录)**: 刀具更换历史、原因记录
- **UptimeLog (开机日志)**: 每日开机率统计
- **SparePart (备件)**: 库存管理、安全线设置

### 枚举类型

- **MachineStatus**: RUNNING, STANDBY, MAINTENANCE, OFFLINE
- **ToolStatus**: NORMAL, WARNING, CRITICAL, CHANGED
- **ToolType**: MILLING, TURNING, DRILLING, GRINDING
- **AlertSeverity**: LOW, MEDIUM, HIGH, CRITICAL
- **ChangeReason**: NORMAL_WEAR, PREMATURE_FAILURE, SCHEDULED_MAINTENANCE, QUALITY_ISSUE

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- PostgreSQL >= 14.0
- npm 或 yarn 或 pnpm

### 安装步骤

1. **克隆项目**

```bash
cd cnc-tool-life-monitor
```

2. **安装依赖**

```bash
npm install
```

3. **配置数据库**

复制 `.env.example` 为 `.env` 并修改数据库连接字符串：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
DATABASE_URL="postgresql://username:password@localhost:5432/cnc_tool_monitor?schema=public"
```

4. **创建数据库**

在 PostgreSQL 中创建数据库：

```sql
CREATE DATABASE cnc_tool_monitor;
```

5. **运行数据库迁移**

```bash
npm run prisma:migrate
```

6. **生成 Prisma Client**

```bash
npm run prisma:generate
```

7. **填充示例数据**

```bash
npm run prisma:seed
```

8. **启动开发服务器**

```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动。

### 一键设置

```bash
npm run db:setup
```

## 项目结构

```
cnc-tool-life-monitor/
├── app/
│   ├── components/
│   │   ├── ui/                    # 基础UI组件
│   │   │   ├── Loading.tsx        # 加载状态组件
│   │   │   ├── Empty.tsx          # 空状态组件
│   │   │   └── Error.tsx          # 错误状态组件
│   │   ├── ToolProgress.tsx       # 刀具进度卡片
│   │   ├── RealTimeTimer.tsx      # 实时计时器
│   │   ├── StatusCard.tsx         # 状态卡片
│   │   ├── AlertList.tsx          # 预警列表
│   │   ├── ChangeRecordList.tsx   # 更换记录列表
│   │   ├── Charts.tsx             # 图表组件
│   │   └── NotFound.tsx           # 404页面
│   ├── lib/
│   │   ├── utils.ts               # 工具函数
│   │   └── api.ts                 # 数据访问层
│   ├── routes/
│   │   ├── index.lazy.tsx         # 刀具监测首页
│   │   ├── dashboard.lazy.tsx     # 统计看板页
│   │   └── layout.tsx             # 布局组件
│   ├── styles/
│   │   └── tailwind.css           # 全局样式
│   └── root.tsx                   # 根布局
├── prisma/
│   ├── schema.prisma              # 数据模型定义
│   └── seed.ts                    # 种子数据脚本
├── tailwind.config.js             # Tailwind 配置
├── tsconfig.json                  # TypeScript 配置
├── vite.config.ts                 # Vite 配置
├── package.json                   # 依赖配置
└── README.md                      # 项目文档
```

## 示例数据

种子脚本会创建以下示例数据：

- **5 台机床**: 立式加工中心、数控车床、高速铣床等
- **11 把刀具**: 铣刀、车刀、钻头、砂轮等
- **23 条加工记录**: 包含当前运行中的任务
- **8 条更换记录**: 不同更换原因的历史记录
- **8 条预警消息**: 包含寿命预警、库存预警等
- **14 天开机率日志**: 用于趋势图展示
- **6 种备件**: 包含库存不足的备件

## 核心功能说明

### 刀具寿命计算

- **使用率%** = (已使用时间 / 总寿命时间) × 100
- **剩余时间** = 总寿命时间 - 已使用时间
- **状态判断**:
  - 正常: 使用率 < 70%
  - 预警: 70% ≤ 使用率 < 90%
  - 临界: 使用率 ≥ 90%

### 预警系统

- **刀具寿命预警**: 当刀具使用率达到 70% 时触发
- **刀具寿命临界**: 当刀具使用率达到 90% 时触发（最高优先级）
- **备件库存预警**: 当库存低于安全线时触发
- **设备停机预警**: 当设备进入维护或离线状态时触发

### 开机率统计

开机率 = 当日实际运行时间 / 24小时 × 100%

- 工作日基准: 16小时
- 周末基准: 4小时

## 部署

### 构建生产版本

```bash
npm run build
```

### 启动生产服务器

```bash
npm start
```

## 开发说明

### 添加新的工具函数

在 `app/lib/utils.ts` 中添加：

```typescript
export function myUtilityFunction(param: Type): ReturnType {
  // 实现
}
```

### 添加新的组件

在 `app/components/` 目录下创建新组件，遵循现有组件的命名和样式规范。

### 修改数据模型

1. 编辑 `prisma/schema.prisma`
2. 运行迁移: `npm run prisma:migrate`
3. 重新生成 Client: `npm run prisma:generate`

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request。
