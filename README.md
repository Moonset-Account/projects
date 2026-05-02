# 个人健身计划编排工作台

一个面向重度健身爱好者的全栈训练管理工具，支持周期计划编排、训练日志记录和力量进步追踪。

## 技术栈

- **前端框架**: Astro + React 18 + TypeScript
- **样式方案**: Tailwind CSS
- **数据层**: SQLite (better-sqlite3)
- **交互库**: 
  - @dnd-kit (拖拽排课)
  - Recharts (数据可视化)
  - Lucide React (图标)

## 项目结构

```
personal-trainer-session-planner/
├── data/                          # SQLite 数据库文件目录
│   └── workout.db                 # 数据库文件 (自动创建)
│
├── src/
│   ├── components/                # React 组件
│   │   ├── ui/                    # 基础 UI 组件
│   │   │   ├── Loading.tsx        # 加载状态
│   │   │   ├── EmptyState.tsx     # 空状态
│   │   │   └── ErrorState.tsx     # 错误状态
│   │   ├── App.tsx                # 主应用组件
│   │   ├── Navigation.tsx         # 侧边导航
│   │   ├── ExerciseCard.tsx       # 动作卡片 (支持拖拽)
│   │   ├── PlannerPage.tsx        # 页面1: 计划编排
│   │   └── LogsPage.tsx           # 页面2: 训练日志
│   │
│   ├── layouts/
│   │   └── Layout.astro           # 全局布局
│   │
│   ├── lib/                       # 服务端逻辑
│   │   ├── db.ts                  # SQLite 连接和初始化
│   │   ├── utils.ts               # 工具函数
│   │   └── seedData.ts            # 示例数据生成
│   │
│   ├── pages/                     # Astro 页面和 API 路由
│   │   ├── api/                   # 服务端 API 路由
│   │   │   ├── exercises.ts       # 动作库 CRUD
│   │   │   ├── templates.ts       # 计划模板 CRUD
│   │   │   ├── training-days.ts   # 训练日管理
│   │   │   ├── day-exercises.ts   # 训练日动作管理
│   │   │   ├── logs.ts            # 训练日志 CRUD
│   │   │   ├── log-sets.ts        # 日志组记录 CRUD
│   │   │   └── stats.ts           # 统计数据
│   │   └── index.astro            # 入口页面
│   │
│   ├── styles/
│   │   └── global.css             # 全局样式 (Tailwind)
│   │
│   └── types/
│       └── index.ts               # TypeScript 类型定义
│
├── astro.config.mjs               # Astro 配置
├── tailwind.config.js             # Tailwind 配置
├── tsconfig.json                  # TypeScript 配置
└── package.json
```

## 服务端与前端组织方式

本项目采用 **Astro 同构架构**，服务端和前端代码共存于同一项目：

### 服务端层 (`src/pages/api/`)

- 基于 Astro 的 API 路由机制
- 使用 `better-sqlite3` 直接操作 SQLite 数据库
- 所有数据库连接和操作都在服务端执行
- API 路由格式: `GET/POST/PUT/DELETE /api/[资源]`

### 前端层 (`src/components/`)

- React 组件通过 `client:load` 等指令激活
- 通过 `fetch` 调用同域的 API 路由
- 拖拽、图表、表单交互等都在客户端执行

### 数据流向

```
React 组件
    ↓ fetch()
API 路由 (服务端)
    ↓ better-sqlite3
SQLite 数据库
```

## 核心功能

### 页面1: 周期计划编排与动作库管理

#### 拖拽排课
- 左侧动作库展示所有可用动作
- 从动作库拖拽动作到训练日区域
- 同一训练日内可拖拽调整动作顺序
- 训练日可折叠展开

#### 动作搜索与筛选
- 实时关键词搜索动作名称和描述
- 按目标肌群筛选 (胸部/背部/肩部/腿部等)
- 按动作分类筛选 (力量/复合/孤立)

#### 动作参数配置
- 组数 (1-20 组)
- 次数范围 (如 8-12 或固定次数)
- 计划重量 (kg)
- 组间休息时间 (30秒 - 5分钟)

#### 计划模板管理
- 多模板切换
- 添加/删除训练日
- 添加自定义动作到动作库

### 页面2: 训练日志记录与力量进步曲线

#### 当日打卡
- 按日期浏览训练记录
- 快速输入重量和次数
- 实时计算训练量 (重量 × 次数)
- 标记组是否完成

#### 实际 vs 计划对比
- 显示计划的组数/次数/重量
- 自动判断是否达标
- 高亮个人记录 (PR)

#### 多动作折线图
- 从左侧选择一个或多个动作
- 同时展示多个动作的重量进步曲线
- Recharts 驱动的交互式图表
- 支持悬停查看详细数据

#### 训练量趋势
- 30天训练量堆积面积图
- 展示总训练量随时间变化

#### 个人记录看板
- 卡片式展示所有动作的 PR
- 显示最大重量、最大次数、创造日期
- 彩色渐变顶部条

## 状态处理

### Loading 状态
- 初始加载时全屏加载动画
- 保存操作时按钮内加载指示器
- 支持文字描述

### Empty 状态
- 无动作时显示动作库空状态
- 搜索无结果时显示搜索空状态
- 无训练日志时显示日志空状态
- 可配置操作按钮

### Error 状态
- 网络请求失败时显示
- 支持重试按钮
- 支持全屏和内联两种模式

## 示例数据

首次运行时会自动生成示例数据：

### 动作库 (12个动作)
- **力量动作**: 杠铃深蹲、硬拉、卧推、杠铃划船、杠铃过头推、腿举
- **复合动作**: 引体向上、双杠臂屈伸
- **孤立动作**: 哑铃飞鸟、绳索下压、哑铃弯举、卷腹

### 训练计划
- **四分化训练计划**:
  - 周一: 胸 (卧推、哑铃飞鸟、绳索下压)
  - 周二: 背 (硬拉、杠铃划船、引体向上、哑铃弯举)
  - 周三: 肩 (杠铃过头推、双杠臂屈伸)
  - 周四: 腿 (杠铃深蹲、腿举、卷腹)

### 训练日志
- 最近7天的训练记录
- 包含实际完成的重量和次数
- 支持查看历史日期

## 安装与运行

### 环境要求
- Node.js 18+
- npm 或 pnpm

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

然后访问 http://localhost:4321

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 数据库

数据库文件位于 `data/workout.db`，首次运行时自动创建。

### 数据表

1. **exercises** - 动作库
2. **plan_templates** - 计划模板
3. **training_days** - 训练日
4. **day_exercises** - 训练日动作关联
5. **training_logs** - 训练日志
6. **log_sets** - 每组记录详情

### 重置数据库

删除 `data/workout.db` 文件后重启应用，会重新创建数据库并填充示例数据。

## 专业工作台设计

面向重度健身爱好者的设计考量：

1. **深色主题**: 降低视觉疲劳，适合长时间使用
2. **高密度信息**: 一屏展示更多数据，减少滚动
3. **快速输入**: 数字输入框支持 Tab 快速切换
4. **键盘导航**: 支持键盘操作提高效率
5. **即时反馈**: 操作后立即看到结果
6. **数据密集图表**: 多维度数据可视化

## License

MIT
