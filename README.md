# 琴行课时管理系统

一个基于 Next.js + TypeScript + Prisma + PostgreSQL 的琴行课程消课与剩余课时查询系统。

## 🎯 业务场景

解决家长经常询问剩余课时，老师手工查记录效率低下的问题：

- **老师端**：一键消课、备注记录、视频附件挂载
- **家长端**：剩余课时查询、学习记录查看、到期提醒

## ✨ 功能特性

### 教师端功能
- 📋 **一键消课**：快速选择学生和课程，记录上课情况
- 🎁 **课时分离**：常规课时与赠送课时分开统计和展示
- 📅 **请假补课**：支持请假和补课状态的特殊记录
- 📝 **课后备注**：详细记录学习内容、进步点和作业
- 🎬 **视频附件**：挂载课堂练习视频，方便家长查看
- 👥 **学生管理**：查看所有学生的课时包情况和学习进度

### 家长端功能
- 📊 **课时统计**：一目了然的剩余课时展示
- 📈 **进度卡片**：直观的课时包进度条
- 📚 **学习记录**：时间线形式的完整上课记录
- ⏰ **到期提醒**：课时即将到期时醒目提醒
- 🎬 **视频回放**：查看老师上传的课堂视频

### 通用特性
- 📱 **移动端适配**：完美适配手机和平板
- 🔄 **角色切换**：便捷的角色切换功能
- ⏳ **加载状态**：优雅的 Loading 动画
- 📭 **空状态**：友好的空数据提示
- ❌ **错误处理**：完善的错误状态展示

## 🛠️ 技术栈

- **前端框架**: Next.js 14 (App Router)
- **编程语言**: TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **样式方案**: Tailwind CSS
- **日期处理**: date-fns
- **工具函数**: clsx, tailwind-merge

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页（教师工作台/家长课时统计）
│   ├── students/          # 学生管理页（教师端）
│   │   └── page.tsx
│   └── history/           # 学习记录页（家长端）
│       └── page.tsx
├── components/
│   ├── layout/            # 布局组件
│   │   └── Header.tsx     # 头部导航
│   ├── shared/            # 共享组件
│   │   └── Timeline.tsx   # 时间线组件
│   ├── teacher/           # 教师端组件
│   │   └── LessonCheckinForm.tsx  # 消课表单
│   └── ui/                # UI 组件
│       ├── Badge.tsx      # 徽章组件
│       ├── Button.tsx     # 按钮组件
│       ├── Card.tsx       # 卡片组件
│       ├── Empty.tsx      # 空状态组件
│       ├── Error.tsx      # 错误状态组件
│       ├── Loading.tsx    # 加载状态组件
│       └── RoleGuard.tsx  # 权限守卫组件
├── contexts/              # React Context
│   └── AuthContext.tsx    # 认证上下文
├── lib/                   # 工具库
│   ├── mockData.ts        # 模拟数据
│   ├── prisma.ts          # Prisma 客户端
│   └── utils.ts           # 工具函数
└── types/                 # 类型定义
    └── index.ts

prisma/
├── schema.prisma          # 数据模型
└── seed.ts                # 种子数据
```

## 🚀 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm 或 yarn
- PostgreSQL 数据库

### 安装步骤

1. **安装依赖**

```bash
npm install
```

2. **配置数据库**

复制环境变量模板：

```bash
cp .env.example .env
```

修改 `.env` 文件中的数据库连接字符串：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/music_school?schema=public"
```

3. **初始化数据库**

```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 推送数据库结构
npm run prisma:push

# 填充示例数据
npm run prisma:seed
```

4. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000 即可查看应用。

### 无数据库模式

应用内置了完整的模拟数据，即使没有配置 PostgreSQL 数据库也可以正常体验所有功能。

直接运行：

```bash
npm run dev
```

## 👥 示例账号

| 角色 | 邮箱 | 说明 |
|------|------|------|
| 老师 | teacher@music.com | 李老师 |
| 家长 | parent@music.com | 王妈妈 |

在页面顶部点击「老师端」/「家长端」按钮即可切换角色。

## 📊 数据模型

### 核心模型

- **User**：用户（老师/家长）
- **Student**：学生
- **Course**：课程
- **LessonPackage**：课时包（包含常规课时和赠送课时）
- **LessonRecord**：上课记录
- **Attachment**：附件

### 枚举类型

- **UserRole**: `TEACHER` | `PARENT`
- **LessonStatus**: `COMPLETED` | `LEAVE` | `MAKEUP` | `CANCELLED`

## 🎨 设计特色

### 移动端优先

- 响应式布局，完美适配手机、平板和桌面
- 底部导航栏（移动端）
- 触摸友好的交互

### 状态设计

- **Loading**: 骨架屏动画、加载指示器
- **Empty**: 友好的空状态提示
- **Error**: 清晰的错误信息和重试按钮

### 视觉风格

- 清新现代的配色方案
- 细腻的微交互动画
- 卡片式布局
- 统一的设计语言

## 📝 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | 代码检查 |
| `npm run prisma:generate` | 生成 Prisma 客户端 |
| `npm run prisma:push` | 推送数据库结构 |
| `npm run prisma:studio` | 打开 Prisma Studio |
| `npm run prisma:seed` | 填充示例数据 |

## 🔧 开发说明

### 添加新页面

在 `src/app/` 目录下创建新的文件夹和 `page.tsx` 文件。

### 修改数据模型

1. 编辑 `prisma/schema.prisma`
2. 运行 `npm run prisma:push`
3. 运行 `npm run prisma:generate`

### 修改模拟数据

编辑 `src/lib/mockData.ts` 文件中的模拟数据。

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
