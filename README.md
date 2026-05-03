# 童画成长 - 少儿美术作品档案与点评进度系统

一个基于 Next.js + TypeScript + Prisma + SQLite 的少儿美术机构作品档案管理系统，帮助老师按课程沉淀学生作品、生成阶段点评并展示成长轨迹。

## ✨ 功能特性

### 页面 1: 作品归档与课程主题管理

- **作品网格展示**：响应式卡片网格，展示作品图片、标题、学员、评分、标签等信息
- **多维度筛选**：支持按学员、课程、家长可见状态、点评状态筛选
- **智能搜索**：支持按作品标题、描述、课程主题搜索
- **统计概览**：
  - 总学员数
  - 作品总数
  - 点评完成率
  - 待点评作品数
- **权限视图**：区分家长可见/不可见状态
- **状态标签**：已点评/待点评、已公开/未公开

### 页面 2: 学员成长档案与续班提醒看板

- **学员列表**：侧边栏展示所有学员，支持快速选择
- **续班提醒**：顶部醒目标识待续班学员，支持快速跳转
- **成长档案详情**：
  - 学员基本信息卡（头像、年龄、性别、家长联系方式等）
  - 能力维度雷达图（创造力、技法、表现力、色彩感、构图、专注力）
  - 与班级平均对比图表
  - 作品时间轴（按时间倒序展示，带评分和状态标签）
  - 家长反馈展示
- **统计概览**：
  - 点评完成率
  - 待续班学员数

### UI 设计特性

- **温和清晰的教育后台设计**：浅色主题，柔和配色
- **媒体网格**：响应式布局，支持 1-4 列自适应
- **时间线组件**：垂直时间轴，带评分指示器
- **评分可视化**：雷达图、进度圆环、统计卡片
- **完整状态处理**：
  - Loading 状态（骨架屏、加载动画）
  - Empty 状态（空列表提示）
  - Error 状态（错误提示与重试）

## 🛠️ 技术栈

- **前端框架**：Next.js 14.2 (App Router)
- **开发语言**：TypeScript 5.4
- **样式方案**：Tailwind CSS 3.4
- **ORM**：Prisma 5.15
- **数据库**：SQLite
- **图表库**：Recharts 2.12
- **图标库**：Lucide React 0.39

## 📦 项目结构

```
art-class-portfolio-review/
├── prisma/
│   ├── migrations/          # 数据库迁移文件
│   ├── schema.prisma        # 数据模型定义
│   ├── seed.ts              # 示例数据种子脚本
│   └── dev.db               # SQLite 数据库文件
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── artworks/    # 作品 API
│   │   │   ├── courses/     # 课程 API
│   │   │   └── students/    # 学员 API
│   │   ├── growth/          # 成长档案页面
│   │   │   └── page.tsx
│   │   ├── globals.css      # 全局样式
│   │   ├── layout.tsx       # 根布局
│   │   └── page.tsx         # 作品归档页面
│   ├── components/
│   │   ├── artwork/         # 作品相关组件
│   │   │   └── ArtworkCard.tsx
│   │   ├── charts/          # 图表组件
│   │   │   └── SkillRadarChart.tsx
│   │   ├── layout/          # 布局组件
│   │   │   └── Header.tsx
│   │   ├── stats/           # 统计组件
│   │   │   └── StatCard.tsx
│   │   ├── student/         # 学员相关组件
│   │   │   └── StudentCard.tsx
│   │   ├── timeline/        # 时间线组件
│   │   │   └── ArtworkTimeline.tsx
│   │   └── ui/              # UI 组件
│   │       ├── Empty.tsx
│   │       ├── Error.tsx
│   │       └── Loading.tsx
│   └── lib/
│       ├── prisma.ts        # Prisma 客户端实例
│       └── utils.ts         # 工具函数
├── .env                     # 环境变量
├── next.config.js           # Next.js 配置
├── tailwind.config.ts       # Tailwind 配置
├── tsconfig.json            # TypeScript 配置
├── package.json             # 依赖管理
└── README.md                # 项目说明
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置数据库

项目已配置好 SQLite 数据库，无需额外配置。数据库文件位于 `prisma/dev.db`。

### 3. 运行数据库迁移

```bash
npx prisma migrate dev
```

### 4. 填充示例数据

```bash
npm run seed
# 或手动执行
npx tsx prisma/seed.ts
```

示例数据包含：
- 4 个学员（小明、小红、小华、小美）
- 4 门课程（创意绘画、色彩探索、手工艺术、素描进阶）
- 11 件作品（带图片、评分、老师点评）
- 6 条家长反馈

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

### 其他命令

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 打开 Prisma Studio（数据库可视化工具）
npm run prisma:studio

# 重新生成 Prisma Client
npm run prisma:generate

# 代码检查
npm run lint
```

## 📊 数据模型

### Student (学员)
- 基本信息：姓名、年龄、性别
- 家长信息：姓名、电话
- 关联：作品列表、报名记录、反馈列表

### Course (课程)
- 基本信息：名称、描述
- 标签：课程标签、推荐材料
- 关联：作品列表、报名记录

### Enrollment (报名记录)
- 状态：在读中、已完成、已退学、待续班
- 时间：开始日期、结束日期
- 关联：学员、课程

### Artwork (作品)
- 基本信息：标题、图片、描述、课程主题
- 标签：作品标签、使用材料
- 点评：老师点评、是否对家长可见
- 评分：创造力、技法、表现力、色彩感、构图、专注力
- 关联：学员、课程、家长反馈

### ParentFeedback (家长反馈)
- 内容：反馈文字、评分
- 关联：作品、学员

## 🎨 设计特点

### 颜色系统

- **主色调 (Primary)**：蓝色系 (#0ea5e9) - 专业、信任
- **强调色 (Accent)**：紫色系 (#d946ef) - 创意、艺术
- **成功色 (Success)**：绿色系 (#22c55e) - 完成、通过
- **警告色 (Warning)**：黄色系 (#f59e0b) - 待续班、待处理
- **危险色 (Danger)**：红色系 (#ef4444) - 错误、危险

### 组件设计原则

1. **温和清晰**：圆角、阴影、过渡动画，营造友好的教育后台氛围
2. **响应式**：支持移动端到桌面端的完整适配
3. **可访问性**：合理的颜色对比度、语义化标签
4. **状态完整**：每个页面都有 Loading、Empty、Error 三种状态

## 🔧 开发说明

### 添加新的 API 路由

在 `src/app/api/` 目录下创建新的路由文件夹，添加 `route.ts` 文件：

```typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const data = await prisma.model.findMany();
  return NextResponse.json({ data });
}
```

### 修改数据模型

1. 编辑 `prisma/schema.prisma`
2. 运行迁移：`npx prisma migrate dev`
3. 重新生成客户端：`npx prisma generate`

### 自定义主题色

编辑 `tailwind.config.ts` 中的 `theme.extend.colors` 配置。

## 📝 注意事项

1. **SQLite 限制**：由于使用 SQLite，不支持原生的列表类型和复合类型。项目中使用逗号分隔的字符串存储标签和材料列表，在前端通过 `parseTags`/`serializeTags` 函数处理。

2. **图片存储**：示例数据使用 API 生成的图片 URL。生产环境建议使用对象存储服务（如 AWS S3、阿里云 OSS 等）。

3. **权限控制**：当前版本是演示版本，未实现完整的权限系统。生产环境建议添加：
   - 用户认证（老师/家长角色）
   - 基于角色的访问控制（RBAC）
   - API 路由鉴权

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📄 许可证

MIT License - 详见 LICENSE 文件。
