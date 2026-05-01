# 健身工作室私教课体测数据跟踪系统

一个基于 SolidStart + TypeScript + Prisma + SQLite 的全栈健身工作室管理系统，帮助教练直观展示学员体测变化和课时消耗。

## 功能特性

### 📊 体测数据录入与对比页面

- **多指标数据展示**：体重、体脂率、肌肉量、BMI 等核心指标实时展示
- **阶段对比卡**：支持 6 项核心指标（体重、体脂率、肌肉量、腰围、胸围、臀围）的前后对比
- **BMI 体脂评估**：可视化 BMI 指数评估，包含理想体重范围和目标提示
- **历史记录**：可折叠的历史体测记录面板，支持查看详细数据
- **照片对比**：预留照片对比功能区域（正面、侧面、背面）

### 📈 身体机能变化曲线与课程余额页面

- **多图表切换**：支持 5 种图表类型（体重变化、体脂率变化、肌肉量变化、身体维度、综合对比）
- **时间范围筛选**：本周、本月、本季度、本年、全部时间范围选择
- **课程进度**：课程进度条、已使用/剩余课时展示
- **续费提醒**：当剩余课时 ≤ 20% 时自动高亮提醒
- **身体成分分析**：体重、体脂率、肌肉量、BMI 的统计面板

### 🎨 高级仪表盘视觉设计

- **数据摘要卡**：StatCard 组件支持变化值、百分比、趋势显示
- **分栏布局**：响应式网格布局，支持移动端单列、桌面端多列
- **渐变色设计**：Primary / Accent 双主题配色系统
- **微交互动画**：卡片悬停效果、图表渐入动画、平滑过渡

### 📱 移动端适配

- **响应式设计**：基于 Tailwind CSS 的完整响应式布局
- **侧边栏导航**：移动端抽屉式侧边栏，桌面端固定导航
- **触摸优化**：按钮、输入框尺寸适配触摸操作

### 🚦 状态管理

- **Loading 状态**：加载中动画、骨架屏占位
- **Empty 状态**：空数据提示、引导操作
- **Error 状态**：错误处理、重试机制

## 技术栈

- **框架**: SolidStart 1.3.2
- **语言**: TypeScript 5.6
- **ORM**: Prisma 5.21
- **数据库**: SQLite
- **样式**: Tailwind CSS 3.4
- **图表**: Chart.js 4.4

## 项目结构

```
fitness-coach-metrics-tracker/
├── prisma/
│   ├── schema.prisma    # 数据库模型定义
│   ├── seed.ts          # 种子数据
│   └── dev.db           # SQLite 数据库（运行后生成）
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Loading.tsx      # 加载状态组件
│   │   │   ├── Empty.tsx        # 空状态组件
│   │   │   └── Error.tsx        # 错误状态组件
│   │   ├── Chart.tsx            # 图表组件
│   │   ├── Layout.tsx           # 布局组件
│   │   └── StatCard.tsx         # 数据摘要卡组件
│   ├── lib/
│   │   ├── types.ts             # TypeScript 类型定义
│   │   └── utils.ts             # 工具函数
│   ├── routes/
│   │   ├── api/
│   │   │   ├── clients.ts       # 学员 API
│   │   │   ├── clients/[id].ts  # 单个学员 API
│   │   │   ├── measurements.ts  # 体测数据 API
│   │   │   ├── courses.ts       # 课程 API
│   │   │   └── course-usage.ts  # 课时使用 API
│   │   ├── clients/[id]/
│   │   │   ├── measurements.tsx # 体测数据页面
│   │   │   └── progress.tsx     # 进度跟踪页面
│   │   ├── index.tsx            # 首页（学员列表）
│   │   └── root.tsx             # 根组件
│   ├── server/
│   │   └── db.ts                # Prisma 客户端
│   └── app.css                  # 全局样式
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
└── app.config.ts
```

## 数据模型

### Client（学员）
- `id` - 唯一标识
- `name` - 姓名
- `gender` - 性别
- `birthDate` - 出生日期
- `phone` - 电话
- `email` - 邮箱
- `notes` - 备注

### BodyMeasurement（体测数据）
- `weight` - 体重 (kg)
- `height` - 身高 (cm)
- `bodyFat` - 体脂率 (%)
- `muscleMass` - 肌肉量 (kg)
- `bmi` - BMI 指数
- `waist` - 腰围 (cm)
- `hip` - 臀围 (cm)
- `chest` - 胸围 (cm)
- `shoulder` - 肩宽 (cm)
- `armLeft/armRight` - 臂围 (cm)
- `thighLeft/thighRight` - 大腿围 (cm)
- `calfLeft/calfRight` - 小腿围 (cm)
- `restingHR` - 静息心率
- `bloodPressureSystolic/Diastolic` - 血压
- `flexibility` - 柔韧性
- `endurance` - 耐力
- `strengthUpper/Lower` - 力量
- `frontPhoto/sidePhoto/backPhoto` - 体测照片
- `measuredAt` - 测量日期

### Course（课程）
- `name` - 课程名称
- `totalSessions` - 总课时
- `usedSessions` - 已使用课时
- `price` - 课程金额
- `startDate` - 开始日期
- `endDate` - 结束日期
- `isActive` - 是否活跃

### CourseUsage（课时使用记录）
- `usedAt` - 使用日期
- `notes` - 备注

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 推送数据库模型
npx prisma db push

# 生成 Prisma 客户端
npx prisma generate
```

### 3. 填充示例数据

```bash
# 运行种子数据（需要先安装 tsx 或 ts-node）
npm install -g tsx
npx tsx prisma/seed.ts
```

或者手动在 Prisma Studio 中添加数据：

```bash
npx prisma studio
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看应用

## 示例数据

系统包含以下示例数据：

**学员：张明**
- 性别：男
- 年龄：33 岁
- 目标：减脂增肌

**体测记录（4 次）：**

| 日期 | 体重 | BMI | 体脂率 | 肌肉量 |
|------|------|-----|--------|--------|
| 2025-01-15 | 85.5kg | 26.9 | 28.5% | 32.4kg |
| 2025-02-15 | 83.2kg | 26.2 | 26.8% | 33.1kg |
| 2025-03-15 | 81.0kg | 25.5 | 24.5% | 34.2kg |
| 2025-04-15 | 79.5kg | 25.0 | 22.8% | 35.0kg |

**课程：减脂增肌私教课程**
- 总课时：48 节
- 已使用：32 节
- 剩余：16 节
- 金额：¥19,200
- 状态：进行中

## API 接口

### 学员管理
- `GET /api/clients` - 获取学员列表
- `POST /api/clients` - 创建学员
- `GET /api/clients/:id` - 获取单个学员详情
- `PUT /api/clients/:id` - 更新学员
- `DELETE /api/clients/:id` - 删除学员

### 体测数据
- `GET /api/measurements?clientId=:id` - 获取学员体测数据
- `POST /api/measurements` - 创建体测记录
- `PUT /api/measurements` - 更新体测记录
- `DELETE /api/measurements?id=:id` - 删除体测记录

### 课程管理
- `GET /api/courses?clientId=:id` - 获取学员课程
- `POST /api/courses` - 创建课程
- `PUT /api/courses` - 更新课程

### 课时使用
- `POST /api/course-usage` - 记录上课
- `DELETE /api/course-usage?id=:id` - 取消上课记录

## 工具函数

### BMI 计算
```typescript
calculateBMI(weight: number, heightCm: number): number
getBMIAssessment(weight: number, heightCm: number): BMIAssessment
```

### 数据对比
```typescript
calculateMeasurementComparison(measurements: BodyMeasurement[]): MeasurementComparison | null
```

### 图表数据准备
```typescript
prepareChartData(measurements: BodyMeasurement[], key: keyof BodyMeasurement): ChartDataPoint[]
```

### 日期处理
```typescript
formatDate(date: Date | string): string
formatDateShort(date: Date | string): string
getTimeRangeDates(range: string): { start: Date; end: Date }
filterByDateRange<T>(items: T[], start: Date, end: Date): T[]
```

## 构建部署

### 构建生产版本

```bash
npm run build
```

### 启动生产服务器

```bash
npm start
```

## 开发命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run db:push` | 推送数据库模型 |
| `npm run db:seed` | 运行种子数据 |
| `npm run db:studio` | 打开 Prisma Studio |
| `npm run typecheck` | TypeScript 类型检查 |

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
