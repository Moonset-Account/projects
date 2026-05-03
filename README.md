# 陶艺工作室窑炉排期与作品交付系统

一个基于 SvelteKit + TypeScript + Prisma + SQLite 的陶艺工作室管理系统，用于管理学员作品的窑炉排期和交付流程。

## 技术栈

- **前端框架**: SvelteKit 2.x (Svelte 5)
- **编程语言**: TypeScript
- **ORM**: Prisma
- **数据库**: SQLite
- **样式**: Tailwind CSS 4.x
- **图标**: Lucide Svelte
- **图表**: Recharts

## 功能特性

### 页面1：作品入库与烧制参数登记

- **作品信息管理**: 登记作品名称、学员姓名、作品描述
- **釉色标签系统**: 支持多种釉色选择（青瓷釉、钧瓷釉、透明釉、铁锈釉等）
- **温度曲线配置**: 自定义烧制温度曲线，支持多阶段温度设置
- **尺寸重量录入**: 记录作品的长、宽、高和重量信息
- **作品照片管理**: 支持多张作品照片展示
- **烧制风险提示**: 记录可能的风险因素（如釉层较厚可能流釉）
- **搜索与筛选**: 按作品名称、学员姓名、状态筛选
- **状态管理**: 待排窑、已排窑、烧制中、已完成、已交付、已取消

### 页面2：窑炉批次排期与取件通知

- **拖拽排窑**: 支持拖拽操作将待排窑作品添加到批次中
- **批次管理**: 创建、编辑、删除窑炉批次
- **容量进度显示**: 实时显示批次容量使用情况（已装件数/总容量）
- **状态流转**: 待排窑 → 已排期 → 烧制中 → 已完成
- **取件通知**: 自动生成取件通知记录
- **通知管理**: 查看所有通知记录，标记已读状态
- **窑炉信息**: 支持多窑炉管理

### 通用功能

- **示例数据**: 内置完整的示例数据（窑炉、釉色、作品、批次、通知）
- **状态组件**: Loading、Empty、Error 状态展示
- **移动端适配**: 响应式设计，支持手机、平板、桌面端
- **工作室视觉设计**: 采用暖色调（棕色、琥珀色、橙色）主题，符合陶艺工作室氛围

## 项目结构

```
pottery-studio-kiln-scheduler/
├── prisma/
│   ├── schema.prisma      # 数据模型定义
│   └── seed.ts            # 示例数据种子
├── src/
│   ├── lib/
│   │   ├── components/    # 可复用组件
│   │   │   ├── Loading.svelte      # 加载状态
│   │   │   ├── Empty.svelte        # 空状态
│   │   │   ├── Error.svelte        # 错误状态
│   │   │   ├── Navigation.svelte   # 导航栏
│   │   │   ├── ArtPieceCard.svelte # 作品卡片
│   │   │   ├── ArtPieceForm.svelte # 作品表单
│   │   │   └── TemperatureChart.svelte # 温度曲线图
│   │   └── server/
│   │       └── prisma.ts   # Prisma 客户端
│   ├── routes/
│   │   ├── api/            # API 路由
│   │   │   ├── art-pieces/
│   │   │   ├── batches/
│   │   │   ├── glazes/
│   │   │   ├── kilns/
│   │   │   └── notifications/
│   │   ├── scheduling/     # 窑炉排期页面
│   │   │   ├── +page.server.ts
│   │   │   └── +page.svelte
│   │   ├── +page.server.ts # 作品登记页面
│   │   ├── +page.svelte
│   │   ├── +layout.svelte  # 布局组件
│   │   └── app.css         # 全局样式
│   └── app.d.ts            # 类型定义
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## 数据模型

### 核心实体

- **Kiln (窑炉)**: 名称、容量、最高温度、描述
- **Glaze (釉色)**: 名称、颜色、烧制温度、描述
- **ArtPiece (作品)**: 名称、学员姓名、描述、尺寸重量、照片、风险提示、状态、目标温度
- **Batch (批次)**: 名称、窑炉、状态、排期时间、开始时间、完成时间
- **TemperaturePoint (温度点)**: 时间、温度、描述（用于温度曲线）
- **Notification (通知)**: 类型、收件人、消息、发送时间、阅读状态

### 状态枚举

- **PieceStatus**: PENDING, IN_BATCH, FIRING, COMPLETED, DELIVERED, CANCELLED
- **BatchStatus**: PENDING, SCHEDULED, FIRING, COMPLETED, ARCHIVED
- **NotificationType**: BATCH_SCHEDULED, FIRING_STARTED, FIRING_COMPLETED, PICKUP_READY, PIECE_DELIVERED

## 安装与运行

### 环境要求

- Node.js 18.x 或更高版本
- npm 或 pnpm

### 安装步骤

1. **安装依赖**:

```bash
npm install
```

2. **初始化数据库**:

```bash
npm run db:generate
npm run db:push
```

3. **填充示例数据**:

```bash
npm run db:seed
```

4. **启动开发服务器**:

```bash
npm run dev
```

5. **访问应用**:

打开浏览器访问 `http://localhost:5173`

### 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# 类型检查
npm run check

# 代码格式化
npm run format

# 代码检查
npm run lint

# 数据库管理
npm run db:generate   # 生成 Prisma Client
npm run db:push       # 推送 schema 到数据库
npm run db:seed       # 填充示例数据
npm run db:studio     # 打开 Prisma Studio
```

## 使用指南

### 作品登记流程

1. 进入首页（作品管理）
2. 点击「登记新作品」按钮
3. 填写作品信息：
   - 基本信息：名称、学员姓名、描述
   - 釉色与温度：选择釉色、设置目标温度
   - 尺寸重量：长、宽、高、重量
   - 作品照片：添加图片 URL
   - 温度曲线：配置多阶段烧制温度
   - 风险提示：记录可能的风险因素
4. 点击「登记作品」保存

### 窑炉排期流程

1. 进入「窑炉排期」页面
2. 创建新批次：
   - 点击「新建批次」
   - 填写批次名称、选择窑炉、设置排期时间
3. 拖拽排窑：
   - 左侧显示待排窑作品列表
   - 将作品拖拽到右侧的批次卡片中
4. 管理批次：
   - 查看批次容量进度
   - 开始烧制、完成烧制
   - 展开详情查看批次中的作品
5. 查看通知：
   - 切换到「通知记录」标签
   - 查看排窑通知、取件通知等

### 状态流转说明

**作品状态**:
```
待排窑 → 已排窑 → 烧制中 → 已完成 → 已交付
           ↓
         已取消
```

**批次状态**:
```
待排窑 → 已排期 → 烧制中 → 已完成 → 已归档
```

## API 接口

### 作品管理

- `GET /api/art-pieces` - 获取所有作品
- `POST /api/art-pieces` - 创建新作品
- `GET /api/art-pieces/:id` - 获取单个作品
- `PUT /api/art-pieces/:id` - 更新作品
- `DELETE /api/art-pieces/:id` - 删除作品

### 批次管理

- `GET /api/batches` - 获取所有批次
- `POST /api/batches` - 创建新批次
- `GET /api/batches/:id` - 获取单个批次
- `PUT /api/batches/:id` - 更新批次（包括添加/移除作品、更新状态）
- `DELETE /api/batches/:id` - 删除批次

### 其他接口

- `GET /api/glazes` - 获取所有釉色
- `GET /api/kilns` - 获取所有窑炉
- `GET /api/notifications` - 获取所有通知
- `PUT /api/notifications/:id` - 标记通知已读
- `DELETE /api/notifications/:id` - 删除通知

## 示例数据

系统内置以下示例数据：

### 窑炉
- 电窑 A：容量 15 件，最高 1300°C
- 电窑 B：容量 10 件，最高 1280°C

### 釉色
- 青瓷釉（绿色，1260°C）
- 钧瓷釉（紫色，1300°C）
- 透明釉（白色，1250°C）
- 铁锈釉（棕色，1280°C）

### 作品
- 手工茶杯套装（张三）
- 陶瓷花瓶（李四）
- 陶瓷餐具套装（王五）
- 手工茶壶（赵六）

### 批次
- 2026年5月第1窑（待排窑）
- 2026年5月第2窑（已排期）

### 通知
- 2条排窑通知

## 移动端适配

应用完全支持移动端：

- 响应式网格布局
- 移动端专用导航菜单
- 触摸友好的控件大小
- 优化的表单布局
- 支持拖拽操作

## 视觉设计

### 配色方案

- **主色调**: 琥珀色/棕色（代表陶土和炉火）
- **次要色**: 橙色（代表高温和活力）
- **背景色**: 暖米色（营造工作室氛围）
- **状态色**: 
  - 待处理：黄色
  - 进行中：蓝色
  - 已完成：绿色
  - 错误/警告：红色

### 设计原则

- 卡片式布局，层次分明
- 圆角设计，柔和友好
- 渐变背景，增加深度
- 图标与文字结合，直观易懂
- 微交互动画，提升体验

## 开发说明

### 技术决策

1. **SvelteKit**: 选择 SvelteKit 2.x 是因为其优秀的开发体验和性能表现，Svelte 5 的响应式特性让状态管理更简洁。

2. **Prisma + SQLite**: Prisma 提供类型安全的数据库操作，SQLite 适合小型应用的快速开发和部署。

3. **Tailwind CSS 4.x**: 使用最新版本的 Tailwind CSS，提供更好的开发体验和更小的构建体积。

4. **Lucide Svelte**: 轻量级图标库，与 Svelte 完美集成。

### 组件设计

- **Loading**: 通用加载状态组件，支持多种尺寸
- **Empty**: 空状态组件，支持不同类型（作品、批次、通知）
- **Error**: 错误状态组件，支持重试操作
- **ArtPieceCard**: 作品卡片，展示作品详细信息
- **ArtPieceForm**: 作品表单，支持创建和编辑
- **Navigation**: 导航栏，支持移动端响应式菜单

### 拖拽实现

使用原生 HTML5 Drag and Drop API 实现：

- `dragstart`: 记录拖拽的作品 ID
- `dragover`: 高亮目标批次
- `dragleave`: 取消高亮
- `drop`: 执行添加操作

## 部署

### 生产构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

### 数据库迁移

生产环境部署时，需要运行：

```bash
npm run db:generate
npm run db:push
```

如果需要重新填充数据：

```bash
npm run db:seed
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request。

## 联系

如有问题或建议，请通过以下方式联系：

- 提交 GitHub Issue
- 发送邮件至开发者邮箱
