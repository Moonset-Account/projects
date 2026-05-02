# 🏫 阳光幼儿园 - 每日出勤记录与膳食公示系统

一个基于 Next.js + TypeScript + Prisma + SQLite 的全栈幼儿园管理系统，支持教师出勤点名、请假审批、菜谱管理，以及家长查看菜谱和提交请假申请。

## ✨ 功能特性

### 👨‍🏫 教师端功能

1. **出勤管理页面**
   - 班级切换
   - 头像点名卡（点击循环切换状态：出勤/缺勤/请假/迟到）
   - 出勤率统计
   - 按日期范围导出 Excel 点名册
   - 孩子过敏原提示

2. **请假审批页面**
   - 待审批/已通过/已拒绝 状态筛选
   - 一键通过/拒绝操作
   - 请假详情查看

3. **膳食管理页面**
   - 周视图菜谱展示
   - 发布/取消发布菜谱
   - 历史菜谱归档查看
   - 营养素标签（💪 高蛋白、高钙等）
   - 过敏原提示（⚠️ 花生、鸡蛋等）

### 👨‍👩‍👧 家长端功能

1. **每日菜谱页面**
   - 查看已发布的本周/历史菜谱
   - 营养素标签展示
   - 过敏原警告提示

2. **请假申请页面**
   - 提交请假申请
   - 查看申请审批状态
   - 历史申请记录

### 🔐 权限与安全

- 基于 JWT 的用户认证
- 角色权限分离（教师/家长）
- API 级别的权限控制
- 中间件路由保护

### 📱 界面优化

- 移动端优先的响应式设计
- 底部导航栏（移动端）
- 头像点击快速点名
- Loading/Empty/Error 状态组件

### 🔍 SEO 优化

- 各页面独立 meta title 和 description
- 语义化 HTML 结构

## 🛠️ 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **ORM**: Prisma 5
- **数据库**: SQLite
- **认证**: NextAuth.js
- **样式**: Tailwind CSS
- **Excel 导出**: xlsx
- **日期处理**: date-fns
- **密码加密**: bcryptjs

## 📦 项目结构

```
kindergarten-attendance-meal-board/
├── prisma/
│   ├── schema.prisma    # 数据库模型定义
│   └── seed.ts          # 种子数据
├── src/
│   ├── components/
│   │   ├── Button.tsx       # 按钮组件
│   │   ├── EmptyState.tsx   # 空状态组件
│   │   ├── ErrorMessage.tsx # 错误状态组件
│   │   ├── Layout.tsx       # 布局组件（含导航）
│   │   └── Loading.tsx      # 加载状态组件
│   ├── lib/
│   │   ├── auth.ts       # NextAuth 配置
│   │   ├── prisma.ts     # Prisma 客户端
│   │   └── utils.ts      # 工具函数
│   ├── pages/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth].ts  # 认证 API
│   │   │   ├── attendance/index.ts     # 出勤 API
│   │   │   ├── classes/...             # 班级/孩子 API
│   │   │   ├── leaves/...              # 请假 API
│   │   │   └── meals/...               # 菜谱 API
│   │   ├── attendance/index.tsx  # 出勤管理页（教师）
│   │   ├── leaves/index.tsx      # 请假管理页
│   │   ├── meals/index.tsx       # 膳食管理页
│   │   ├── login.tsx             # 登录页
│   │   ├── 403.tsx               # 无权限页
│   │   ├── _app.tsx              # App 入口
│   │   ├── _document.tsx         # Document 入口
│   │   └── index.tsx             # 首页
│   ├── types/
│   │   └── next-auth.d.ts  # NextAuth 类型扩展
│   └── styles/
│       └── globals.css     # 全局样式（Tailwind）
├── .env                    # 环境变量
├── .env.example            # 环境变量示例
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库架构
npm run db:push

# 导入示例数据
npm run db:seed
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 测试账号

种子数据已创建以下测试账号：

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 教师 | teacher1@kindergarten.com | 123456 |
| 家长 | parent1@parent.com | 123456 |
| 家长 | parent2@parent.com | 123456 |

## 📊 数据库模型

### 核心表

1. **User** - 用户表（教师/家长）
2. **Class** - 班级表
3. **Child** - 孩子表
4. **Attendance** - 出勤记录表
5. **LeaveApplication** - 请假申请表
6. **MealWeek** - 菜谱周表
7. **Meal** - 餐食表

### 枚举类型

```
Role: TEACHER | PARENT
AttendanceStatus: PRESENT | ABSENT | LEAVE | LATE
LeaveStatus: PENDING | APPROVED | REJECTED
MealType: BREAKFAST | LUNCH | DINNER | SNACK
```

## 📝 常用命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 启动生产环境
npm run start

# 数据库操作
npm run db:generate   # 生成 Prisma Client
npm run db:push       # 推送架构到数据库
npm run db:seed       # 导入种子数据
npm run db:studio     # 打开 Prisma Studio

# 代码检查
npm run lint
```

## 🎯 设计亮点

### 高频点名操作优化

- **点击即点名**：点击孩子头像卡片自动循环切换出勤状态（出勤→缺勤→请假→迟到）
- **视觉反馈**：头像边框颜色实时反馈状态
- **状态标签**：底部徽标清晰显示当前状态

### 菜谱展示型布局

- **周视图卡片**：每天一张卡片，展示全部四餐
- **图标区分**：🌅早餐 / ☀️午餐 / 🌙晚餐 / 🍪点心
- **营养素标签**：绿色药丸标签
- **过敏原警告**：红色药丸标签

### 角色权限分离

- **中间件路由保护**：基于 Next.js Middleware
- **API 级别权限**：每个 API 都有角色检查
- **界面差异化**：教师/家长看到不同的导航菜单和功能

### 移动端友好

- **响应式网格**：点名卡自动适应屏幕宽度
- **底部导航**：移动端固定底部导航栏
- **触摸区域**：按钮和卡片足够大，便于操作

## 📄 License

MIT License

## 🤝 贡献

欢迎提交 Issue 和 PR！
