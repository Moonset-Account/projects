# 自媒体多账号评论区负面词监控预警系统

基于 Remix + TypeScript + Prisma + PostgreSQL 的全栈应用，用于实时监控多个自媒体平台评论区的负面词汇，提供预警和快速处理能力。

## 功能特性

### 页面1：评论聚合流
- **实时信息流**: 近24小时内所有平台评论聚合展示
- **双视图切换**: 支持列表视图和瀑布流视图
- **风险等级高亮**: 危急/高危/中危/低危/正常五级风险标记
- **关键词命中标记**: 高亮显示命中的风险词
- **多平台筛选**: 按抖音/快手/小红书/微博/B站/微信筛选
- **快捷处理**: 标记已审核/已处理/隐藏/加入黑名单

### 页面2：词库配置与告警管理
- **风险词库管理**: 添加/编辑/启用/禁用风险词
- **分组维护**: 按业务场景分组管理风险词
- **命中统计**: 实时统计各风险词命中次数
- **告警记录**: 查看系统检测到的风险告警
- **黑名单管理**: 关键词和用户黑名单

## 技术栈

- **前端框架**: Remix 2.x + React 18
- **编程语言**: TypeScript
- **样式方案**: Tailwind CSS
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **日期处理**: dayjs

## 项目结构

```
social-comment-risk-monitor/
├── app/
│   ├── components/          # 通用组件
│   │   ├── CommentCard.tsx   # 评论卡片组件
│   │   ├── Empty.tsx         # 空状态组件
│   │   ├── Loading.tsx       # 加载状态组件
│   │   └── Navigation.tsx    # 导航栏组件
│   ├── routes/              # 页面路由
│   │   ├── _index.tsx        # 评论聚合流页面
│   │   ├── settings.tsx      # 词库配置页面
│   │   ├── api.comments.update.ts   # 评论更新API
│   │   └── api.blacklist.add.ts     # 黑名单添加API
│   ├── types/               # TypeScript类型定义
│   │   └── index.ts
│   ├── utils/               # 工具函数
│   │   ├── index.ts
│   │   └── prisma.server.ts
│   ├── root.tsx             # 根组件
│   └── tailwind.css         # Tailwind样式
├── prisma/
│   ├── schema.prisma        # 数据库模型定义
│   └── seed.ts              # 示例数据种子
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts
└── README.md
```

## 数据库模型

- **Account**: 自媒体账号信息
- **Comment**: 评论内容（含风险等级、状态、命中词）
- **RiskWord**: 风险词库（含分组、风险等级、命中计数）
- **RiskGroup**: 风险词分组
- **HitRecord**: 命中记录
- **AlertRecord**: 告警记录
- **Blacklist**: 黑名单（关键词/用户）

## 安装步骤

### 1. 环境准备

确保已安装：
- Node.js 18+
- PostgreSQL 12+
- npm 或 pnpm

### 2. 安装依赖

```bash
npm install
```

### 3. 配置数据库

创建 `.env` 文件：

```env
DATABASE_URL="postgresql://username:password@localhost:5432/social_comment_monitor?schema=public"
```

创建数据库：

```sql
CREATE DATABASE social_comment_monitor;
```

### 4. 初始化数据库

```bash
# 生成Prisma客户端
npm run prisma:generate

# 执行迁移
npm run prisma:migrate

# 填充示例数据
npm run prisma:seed
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

## 示例数据

运行 `npm run prisma:seed` 后将生成：

- **6个测试账号**: 覆盖抖音、小红书、微博、B站等平台
- **5个风险分组**: 政治敏感、违法违规、低俗色情、人身攻击、虚假信息
- **18个风险词**: 包含"傻逼"、"去死"、"台独"、"骗子"、"假货"等
- **15条测试评论**: 包含各种风险等级的评论示例
- **10+条告警记录**: 系统自动生成的告警
- **3条黑名单**: 预设的关键词和用户黑名单

## 核心交互验证

### 1. 评论流页面验证

**访问**: http://localhost:5173

**验证点**:
- [ ] 顶部统计卡片显示：今日评论、危急风险、高危风险、待处理
- [ ] 筛选功能：平台筛选、风险等级筛选
- [ ] 快捷筛选：点击"危急"、"高危"按钮
- [ ] 视图切换：列表视图 ↔ 瀑布流视图
- [ ] 风险高亮：危急/高危评论有红色边框
- [ ] 关键词高亮：命中的词显示红色背景
- [ ] 评论卡片：显示作者、平台、风险等级、点赞/回复数
- [ ] 快捷操作：点击三个点菜单，尝试"标记已审核"、"标记已处理"、"隐藏评论"、"加入黑名单"
- [ ] 自动刷新：每30秒自动刷新数据

### 2. 词库配置页面验证

**访问**: http://localhost:5173/settings

**验证点 - 风险词库标签**:
- [ ] 显示风险词列表表格
- [ ] 显示命中次数统计
- [ ] 点击"添加风险词"按钮，测试弹窗表单
- [ ] 点击启用/禁用按钮，切换词的状态
- [ ] 点击删除按钮，删除测试词

**验证点 - 分组管理标签**:
- [ ] 显示分组成员卡片
- [ ] 显示每组的风险词数量
- [ ] 点击"添加分组"按钮，测试表单

**验证点 - 告警记录标签**:
- [ ] 显示告警列表
- [ ] 未读告警有橙色背景和红点提示
- [ ] 点击"标记已读"按钮
- [ ] 点击"标记已处理"按钮

**验证点 - 黑名单标签**:
- [ ] 显示黑名单列表
- [ ] 点击"添加黑名单"按钮
- [ ] 测试关键词和用户两种类型
- [ ] 点击"移除"按钮删除黑名单

### 3. 状态验证

**Loading状态**:
- 页面加载时显示骨架屏
- 表单提交时显示加载动画

**Empty状态**:
- 无筛选结果时显示空状态
- 告警/黑名单为空时显示空状态

**Error状态**:
- 根路由错误边界已实现
- 页面级错误展示

## API接口

### 更新评论状态
```
POST /api/comments/update
Form Data:
  - commentId: 评论ID
  - status: 新状态 (REVIEWED/RESOLVED)
  或
  - action: "hide"
```

### 添加黑名单
```
POST /api/blacklist/add
Form Data:
  - type: "keyword" | "user"
  - value: 关键词或用户名
  - reason: 原因（可选）
```

## 生产部署

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

## 开发命令

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run start        # 启动生产服务器
npm run typecheck    # TypeScript类型检查
npm run lint         # ESLint检查
npm run prisma:generate  # 生成Prisma客户端
npm run prisma:migrate   # 执行数据库迁移
npm run prisma:seed      # 填充示例数据
```

## 注意事项

1. **数据库连接**: 确保 PostgreSQL 服务运行，连接字符串正确
2. **时区设置**: 建议统一使用 UTC 时间
3. **实时性**: 当前实现是每30秒刷新一次，生产环境可考虑 WebSocket
4. **权限控制**: 示例未包含用户权限，生产环境需添加
5. **数据量**: 示例数据有限，生产环境需考虑分页和性能优化

## 后续优化建议

- [ ] 添加 WebSocket 实时推送
- [ ] 实现用户权限管理
- [ ] 添加评论回复层级展示
- [ ] 实现风险词批量导入导出
- [ ] 添加数据趋势图表
- [ ] 实现邮件/短信告警通知
- [ ] 添加操作日志审计
- [ ] 优化大数据量下的查询性能
