# 🏡 乡村民宿多人团餐点菜与后厨叫号系统

一个基于 **SvelteKit + TypeScript + Prisma + PostgreSQL** 的全栈团餐管理系统，专为乡村民宿团建场景设计。

## ✨ 功能特性

### 📋 桌台点餐汇总与支付状态页面
- **桌台状态管理**: 实时查看所有桌台的状态（空闲、已占用、点餐中、制作中、上菜中、结账中、清扫中）
- **菜品分组**: 按分类展示菜单，支持快速筛选
- **人数调整**: 灵活设置用餐人数
- **订单备注**: 支持添加订单备注（如不吃辣、加急等）
- **加菜退菜**: 支持创建订单和加菜操作，待制作菜品可退菜
- **桌台状态流转**: 完整的桌台生命周期管理（开台 → 点餐 → 制作 → 上菜 → 结账 → 清扫）

### 🍳 后厨各档口出菜控制台
- **档口切换**: 支持热菜区、凉菜区、主食区、汤品区、饮品区等多个档口
- **叫号队列**: 自动分配叫号，支持大屏幕显示
- **菜品自动合并**: 相同菜品自动合并统计，方便批量制作
- **倒计时预警**: 制作时间超过阈值时自动预警（3分钟警告、5分钟紧急）
- **双视图模式**:
  - **操作台视图**: 详细的操作界面，支持单个/批量操作
  - **大屏视图**: 深色主题，大字体显示，适合后厨大屏幕

### 🎯 设计亮点
- **高频操作优化**: 一键批量操作，减少重复点击
- **实时状态反馈**: 5秒自动刷新，实时同步前台后厨
- **复杂列表更新**: 智能的订单状态流转管理
- **门店型交互设计**: 清晰的视觉层次，符合餐饮行业使用习惯
- **完整状态处理**: Loading/Empty/Error 状态全覆盖

## 🛠️ 技术栈

- **前端框架**: SvelteKit 2.0 + TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **代码规范**: ESLint + Prettier

## 📦 安装与运行

### 前置要求
- Node.js >= 18
- PostgreSQL >= 14

### 安装步骤

1. **克隆项目并安装依赖**
```bash
npm install
```

2. **配置数据库连接**

复制 `.env.example` 为 `.env` 并修改数据库连接字符串：
```bash
cp .env.example .env
```

编辑 `.env` 文件：
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/homestay_kitchen?schema=public"
```

3. **创建数据库**

在 PostgreSQL 中创建数据库：
```sql
CREATE DATABASE homestay_kitchen;
```

4. **初始化数据库表结构**
```bash
npm run db:generate
npm run db:push
```

5. **导入示例数据**
```bash
npm run db:seed
```

6. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:5173 即可使用系统。

## 📁 项目结构

```
src/
├── app.d.ts              # 类型声明
├── lib/
│   ├── components/       # 通用组件
│   │   ├── Loading.svelte        # 加载状态
│   │   ├── Empty.svelte          # 空状态
│   │   └── ErrorDisplay.svelte   # 错误状态
│   ├── server/
│   │   └── prisma.ts    # Prisma 客户端实例
│   └── types/
│       └── index.ts     # 类型定义和常量
└── routes/
    ├── +layout.svelte   # 根布局
    ├── +page.server.ts  # 首页服务端加载
    ├── +page.svelte     # 首页（桌台点餐）
    ├── kitchen/
    │   ├── +page.server.ts  # 后厨页面服务端加载
    │   └── +page.svelte    # 后厨页面
    └── api/
        ├── tables/
        │   ├── +server.ts       # 桌台列表 API
        │   └── [id]/
        │       └── +server.ts   # 单个桌台 API
        ├── orders/
        │   ├── +server.ts       # 订单列表 API
        │   └── [id]/
        │       └── +server.ts   # 单个订单 API
        ├── order-items/
        │   └── [id]/
        │       └── +server.ts   # 订单项 API
        ├── stations/
        │   └── +server.ts       # 档口 API
        ├── dishes/
        │   └── +server.ts       # 菜品 API
        └── categories/
            └── +server.ts       # 分类 API

prisma/
├── schema.prisma       # 数据库模型
└── seed.ts             # 示例数据种子
```

## 📊 数据模型

### 核心实体
- **Table (桌台)**: 桌台号、容量、当前人数、状态、区域
- **Order (订单)**: 订单号、关联桌台、状态、支付状态、总金额、备注
- **OrderItem (订单项)**: 关联菜品、数量、状态、叫号、制作时间
- **Dish (菜品)**: 菜名、价格、分类、所属档口、是否可用
- **Category (分类)**: 分类名、排序
- **Station (档口)**: 档口名、颜色、排序

### 状态枚举

**桌台状态**:
- `AVAILABLE` - 空闲
- `OCCUPIED` - 已占用
- `ORDERING` - 点餐中
- `COOKING` - 制作中
- `SERVING` - 上菜中
- `PAYING` - 结账中
- `CLEANING` - 清扫中

**订单状态**:
- `PENDING` - 待确认
- `CONFIRMED` - 已确认
- `COOKING` - 制作中
- `PARTIALLY_COMPLETED` - 部分完成
- `COMPLETED` - 已完成
- `PAID` - 已支付
- `CANCELLED` - 已取消

**订单项状态**:
- `PENDING` - 待制作
- `COOKING` - 制作中
- `COMPLETED` - 已完成
- `DELIVERED` - 已上菜
- `CANCELLED` - 已取消

## 🎮 使用指南

### 前台操作流程

1. **开台**: 选择空闲桌台 → 点击"开台"按钮
2. **设置人数**: 调整用餐人数
3. **点餐**: 点击菜品添加到购物车，可调整数量
4. **创建订单**: 确认购物车 → 点击"创建订单"
5. **加菜**: 已有订单可继续添加菜品 → 点击"加菜"
6. **退菜**: 待制作的菜品可点击"退菜"
7. **状态流转**: 根据用餐进度点击相应的快速操作按钮

### 后厨操作流程

1. **选择档口**: 点击顶部档口标签切换
2. **查看队列**:
   - **待处理**: 等待开始制作的菜品，按菜品合并显示
   - **制作中**: 正在制作的菜品，显示制作时间
   - **已完成**: 已完成的菜品，等待上菜
3. **开始制作**: 点击"制作"或"开始制作"按钮
4. **完成制作**: 点击"✅ 完成"按钮，自动分配叫号
5. **上菜确认**: 服务员上菜后点击"上菜"按钮
6. **大屏显示**: 点击"切换大屏"按钮切换到大屏视图

## 🔧 可用脚本

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
npm run check        # 类型检查
npm run lint         # 代码检查
npm run format       # 格式化代码
npm run db:generate  # 生成 Prisma 客户端
npm run db:push      # 推送 schema 到数据库
npm run db:seed      # 执行种子数据
npm run db:studio    # 打开 Prisma Studio
```

## 📝 示例数据说明

种子脚本会创建以下示例数据：

- **5 个档口**: 热菜区、凉菜区、主食区、汤品区、饮品区
- **7 个菜品分类**: 招牌热菜、家常小炒、凉拌菜、卤味熟食、主食、汤品、饮料
- **22 道菜品**: 包含农家土鸡炖蘑菇、红烧排骨等特色菜品
- **10 个桌台**: 分布在大厅、包厢、团建区
- **3 个模拟订单**:
  - 桌台 B1: 进行中的团建订单（8人）
  - 桌台 A1: 已支付的历史订单
  - 桌台 T1: 新创建的团建订单（15人，加急）

## 🚀 部署说明

### 生产环境配置

1. **设置环境变量**
```env
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
NODE_ENV="production"
```

2. **构建项目**
```bash
npm run build
```

3. **启动服务**
```bash
node build/index.js
```

### 数据库迁移

生产环境建议使用 `prisma migrate` 进行数据库迁移：

```bash
npx prisma migrate dev --name init
```

## 🤝 贡献指南

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 常见问题

### 1. 数据库连接失败？
- 检查 PostgreSQL 服务是否启动
- 确认数据库用户名密码正确
- 检查数据库是否已创建

### 2. 类型检查报错？
运行以下命令生成类型：
```bash
npm run prepare
npm run db:generate
```

### 3. 如何查看数据库内容？
运行 Prisma Studio：
```bash
npm run db:studio
```

### 4. 如何重置示例数据？
```bash
npm run db:push -- --force-reset
npm run db:seed
```

---

⭐ 如果这个项目对你有帮助，请给一个 Star！
