# 社区共享书屋借阅与逾期提醒系统

一个基于 Astro + React + TypeScript + SQLite 的前端全栈社区共享书屋管理系统。

## 技术栈

- **前端框架**: Astro 6.x + React 19
- **语言**: TypeScript
- **数据库**: SQLite (sql.js)
- **样式**: Tailwind CSS
- **状态管理**: React Hooks (useState, useEffect, useCallback)

## 功能特性

### 页面 1：图书入库与借阅登记页
- ✅ **ISBN 录入**：支持手动输入 ISBN 码，移动端扫码提示
- ✅ **书籍标签**：支持为图书添加分类标签（文学、科技、历史、儿童等）
- ✅ **借阅人信息**：支持借阅人姓名、电话、邮箱的录入与查询
- ✅ **到期日期**：自动计算借阅到期日期
- ✅ **押金记录**：支持押金金额的录入
- ✅ **搜索筛选**：按关键词、状态、标签进行多条件筛选
- ✅ **表格与卡片切换**：桌面端表格视图，移动端卡片视图
- ✅ **状态管理**：完整的 loading/empty/error 状态处理

### 页面 2：逾期提醒与阅读活动看板
- ✅ **逾期排行**：按逾期天数统计和排名
- ✅ **催还状态**：到期状态高亮显示（即将到期、已逾期）
- ✅ **活动报名**：支持在线阅读活动报名
- ✅ **热门书籍统计**：按借阅次数排名展示热门书籍
- ✅ **志愿者值班表**：按日期分组展示志愿者值班安排
- ✅ **Tab 切换**：全部借阅 / 逾期提醒 两个视图

## 项目结构

```
src/
├── components/
│   ├── Books/              # 图书管理组件
│   │   ├── AddBookForm.tsx        # 图书入库表单
│   │   ├── BorrowForm.tsx         # 借阅登记表单
│   │   ├── BookList.tsx           # 图书列表（表格/卡片视图）
│   │   ├── BookManagement.tsx     # 图书管理主组件
│   │   ├── SearchFilter.tsx       # 搜索筛选组件
│   │   └── index.ts
│   ├── Dashboard/          # 看板组件
│   │   ├── OverdueStats.tsx       # 逾期统计卡片
│   │   ├── LoanList.tsx           # 借阅记录列表
│   │   ├── PopularBooks.tsx       # 热门书籍统计
│   │   ├── EventList.tsx          # 活动列表与报名
│   │   ├── ShiftSchedule.tsx      # 志愿者值班表
│   │   ├── Dashboard.tsx          # 看板主组件
│   │   └── index.ts
│   ├── Layout/             # 布局组件
│   │   └── Navigation.tsx
│   ├── Status/             # 状态组件
│   │   ├── Loading.tsx
│   │   ├── Empty.tsx
│   │   └── Error.tsx
│   └── App.tsx             # 主应用组件
├── lib/
│   ├── database.ts         # 数据库初始化与连接
│   ├── types.ts            # TypeScript 类型定义
│   └── services.ts         # 业务逻辑服务层
├── pages/
│   ├── index.astro         # 主页面
│   └── api/                # API 路由
│       ├── books.ts
│       ├── books/[isbn].ts
│       ├── loans.ts
│       ├── loans/[id]/return.ts
│       ├── stats/overdue.ts
│       ├── stats/popular-books.ts
│       ├── events.ts
│       ├── events/[id]/register.ts
│       └── shifts.ts
└── styles/
    └── global.css          # 全局样式（Tailwind）
```

## 数据库设计

### 核心数据表

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `books` | 图书表 | isbn, title, author, publisher, tags, status |
| `borrowers` | 借阅人表 | name, phone, email |
| `loans` | 借阅记录表 | book_id, borrower_id, loan_date, due_date, deposit, status |
| `volunteers` | 志愿者表 | name, phone, avatar_color |
| `shifts` | 值班表 | volunteer_id, shift_date, start_time, end_time |
| `events` | 活动表 | title, description, event_date, max_participants, current_participants |
| `event_registrations` | 活动报名表 | event_id, name, phone, email |

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:4321/

### 构建生产版本

```bash
npm run build
```

## 示例数据

系统已内置以下示例数据：

### 图书示例
- 《百年孤独》- ISBN: 9787544291170 (文学)
- 《人类简史》- ISBN: 9787508647357 (历史)
- 《JavaScript高级程序设计》- ISBN: 9787115545381 (科技)
- 《小王子》- ISBN: 9787544733128 (儿童)
- 《活着》- ISBN: 9787506365437 (文学)

### 借阅人示例
- 张三、李四、王五、赵六

### 借阅记录示例
- 张三借阅《百年孤独》（逾期 5 天）
- 李四借阅《人类简史》（即将到期，剩余 1 天）
- 王五借阅《JavaScript高级程序设计》（正常借阅）

### 活动示例
- "亲子阅读分享会"（2026-01-18）
- "科技书籍交换日"（2026-01-25）
- "文学作品共读会"（2026-02-01）

### 志愿者值班示例
- 未来两周的值班安排，包含张志愿、李志愿、王志愿

## API 接口

### 图书相关
- `GET /api/books` - 获取图书列表（支持筛选、分页）
- `POST /api/books` - 创建新图书
- `GET /api/books/:isbn` - 按 ISBN 查询图书

### 借阅相关
- `GET /api/loans` - 获取借阅记录
- `POST /api/loans` - 创建借阅记录
- `POST /api/loans/:id/return` - 归还图书

### 统计相关
- `GET /api/stats/overdue` - 逾期统计
- `GET /api/stats/popular-books` - 热门书籍统计

### 活动相关
- `GET /api/events` - 获取活动列表
- `POST /api/events/:id/register` - 活动报名

### 值班相关
- `GET /api/shifts` - 获取值班表

## 响应式设计

### 桌面端 (> 768px)
- 表格视图展示数据
- 两列布局展示看板
- 顶部导航栏

### 移动端 (< 768px)
- 卡片视图展示数据
- 单列布局展示看板
- 底部导航栏
- ISBN 扫码提示（使用相机扫描）

## 到期状态高亮

| 状态 | 颜色 | 说明 |
|------|------|------|
| 正常借阅 | 默认 | 距离到期 > 3 天 |
| 即将到期 | 黄色 (#f59e0b) | 距离到期 ≤ 3 天 |
| 已逾期 | 红色 (#dc2626) | 已超过到期日期 |

## 注意事项

1. **数据库持久化**：当前使用 sql.js 的内存数据库，每次重启服务器会重置为示例数据。如需持久化，请考虑使用更好的 SQLite 适配器（如 better-sqlite3）。

2. **生产构建**：生产环境需要安装 Astro 适配器（如 `@astrojs/node` 或 `@astrojs/vercel`）。

3. **移动端扫码**：当前版本仅提供扫码提示，实际扫码功能需要使用 `react-qr-reader` 或类似库实现。

## License

MIT
