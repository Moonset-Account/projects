# 法务函批量自动化打印系统

一个专业的网贷催收律所法务函批量自动化打印系统，基于 React Router + TypeScript + Prisma + PostgreSQL 技术栈构建。

## 功能特性

### 页面1：案件 Excel 批量导入与信息核对

- **四步导入流程**：上传文件 → 字段映射 → 数据预览 → 导入完成
- **文件上传**：支持拖拽上传 .xlsx/.xls 格式文件
- **字段自动映射**：智能识别常用字段，支持手动调整
- **批量数据校验**：自动校验数据格式（身份证号、手机号、金额等）
- **异常行高亮**：校验失败的行以红色背景突出显示
- **仅显示错误**：一键筛选所有错误数据行
- **行详情展开**：点击行查看完整校验错误详情
- **模板预览**：提供标准导入模板说明和示例数据

### 页面2：打印机状态监控与快递单号同步看板

- **打印机状态**：实时监控所有打印机状态（在线/繁忙/离线/错误）
- **打印任务队列**：
  - 任务状态流（等待中 → 打印中 → 已完成/失败）
  - 进度条可视化
  - 失败任务一键重试
  - 任务暂停/继续控制
- **物流同步**：
  - 快递单号列表
  - 物流轨迹时间线
  - 当前位置和状态
  - 签收状态追踪

### 专业后台信息架构

- **侧边栏导航**：专业的后台管理系统布局
- **数据概览**：关键指标统计卡片
- **状态徽章**：统一的状态标识组件
- **面包屑与搜索**：顶部工具栏
- **响应式设计**：支持桌面和移动端

### loading/empty/error 状态

- **Loading 状态**：加载中的旋转动画和提示文字
- **Empty 状态**：空数据时的友好提示和操作引导
- **Error 状态**：错误发生时的详细信息和重试按钮
- **Alert 组件**：支持四种类型（错误/警告/成功/信息）

## 技术栈

- **前端框架**: React 18 + React Router 6
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **构建工具**: Vite
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **Excel 处理**: SheetJS (xlsx)
- **日期处理**: Day.js
- **图标**: Lucide React
- **工具函数**: clsx + tailwind-merge

## 数据模型

### LawCase (案件)
- 案件编号、债务人信息（姓名、身份证、电话、地址）
- 贷款金额、逾期金额、逾期天数、利率
- 案件状态、校验错误记录
- 关联导入批次、打印任务、物流信息

### Printer (打印机)
- 打印机名称、型号、IP 地址
- 状态（在线/繁忙/离线/错误）
- 纸张容量、剩余纸张
- 错误信息、最后打印时间

### PrintJob (打印任务)
- 批次名称、总页数、已打印页数
- 状态（等待中/打印中/已完成/失败/重试中）
- 关联打印机、重试次数
- 错误信息

### Logistics (物流)
- 快递单号、快递公司
- 物流状态、发货时间、送达时间
- 当前位置、状态历史

### ImportBatch (导入批次)
- 文件名、总行数、有效行数、无效行数
- 字段映射配置、错误信息

## 快速开始

### 前置要求

- Node.js 18+
- PostgreSQL 数据库
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 配置数据库

1. 创建 PostgreSQL 数据库
2. 修改 `.env` 文件中的数据库连接字符串：

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/legal_letter_center?schema=public"
```

### 初始化数据库

```bash
# 生成 Prisma Client
npm run prisma:generate

# 执行数据库迁移
npm run prisma:migrate
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173 查看应用

### 构建生产版本

```bash
npm run build
npm run preview
```

## 项目结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Layout.tsx       # 主布局组件
│   │   └── Sidebar.tsx      # 侧边栏导航
│   └── ui/
│       ├── StatCard.tsx     # 统计卡片
│       ├── StatusBadge.tsx  # 状态徽章
│       ├── LoadingState.tsx # 加载状态
│       ├── EmptyState.tsx   # 空状态
│       └── ErrorState.tsx   # 错误状态
├── data/
│   └── mockData.ts          # 示例数据
├── pages/
│   ├── ImportPage.tsx       # 案件导入页面
│   ├── MonitorPage.tsx      # 打印监控页面
│   └── DashboardPage.tsx    # 数据概览页面
├── types/
│   └── index.ts             # TypeScript 类型定义
├── utils/
│   └── index.ts             # 工具函数
├── App.tsx                   # 应用入口
├── main.tsx                  # 渲染入口
└── index.css                 # 全局样式
```

## 页面路由

- `/import` - 案件导入与核对
- `/monitor` - 打印监控看板
- `/dashboard` - 数据概览

## 核心功能说明

### 数据校验规则

系统会自动校验以下字段：

| 字段 | 校验规则 |
|------|----------|
| 案件编号 | 非空 |
| 债务人姓名 | 非空 |
| 贷款金额 | 非空、非负数字 |
| 逾期金额 | 非空、非负数字 |
| 逾期天数 | 非空、非负整数 |
| 身份证号 | 可选，15或18位格式 |
| 手机号 | 可选，11位格式 |

### 打印任务状态流转

```
PENDING (等待中)
    ↓
PRINTING (打印中)
    ↓
COMPLETED (已完成) / FAILED (失败)
                              ↓
                         RETRYING (重试中)
                              ↓
                         PRINTING (打印中)
```

### 物流状态

- 已发货 → 运输中 → 派送中 → 已签收
- 支持时间线展示物流轨迹

## 示例数据

项目内置了完整的示例数据，包括：

- 5 个示例案件
- 4 台打印机（覆盖各种状态）
- 4 个打印任务（不同状态）
- 2 条物流记录

示例数据位于 `src/data/mockData.ts`，开发时可直接使用。

## 注意事项

1. **数据库连接**：确保 PostgreSQL 服务已启动，数据库已创建
2. **打印机连接**：实际部署时需要配置真实打印机驱动
3. **物流 API**：物流信息同步需要对接快递 API
4. **权限控制**：生产环境建议添加用户认证和权限管理

## License

MIT
