# 二手书店库存管理与借阅系统

基于 **SvelteKit + TypeScript + Prisma + SQLite** 构建的二手书店库存管理与读者借阅记录系统，专为实体小型书店设计，提供高效的操作台体验。

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
# 生成 Prisma 客户端
npx prisma generate

# 同步数据库结构
npx prisma db push

# 插入示例数据
npx tsx prisma/seed.ts
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173/ 即可使用系统。

## 📚 功能特性

### 页面 1：书籍入库与 ISBN 检索标注页

- **ISBN 扫码检索**：支持扫码枪扫码，键盘优先交互，按回车自动检索
- **书籍信息自动填充**：ISBN 匹配时自动填充书名、作者、出版社等信息
- **品相评级**：支持 5 级品相评级（全新、几乎全新、非常好、良好、可接受）
- **上架位置录入**：记录书籍在书架上的位置
- **批量入库**：支持多本书籍批量录入
- **库存管理**：已有 ISBN 书籍自动更新库存数量

### 页面 2：借阅流水与读者账户管理页

- **借阅记录列表**：展示所有借阅记录，支持搜索和状态筛选
- **逾期高亮**：
  - 逾期记录红色高亮显示
  - 显示剩余天数/逾期天数
  - 距离到期 3 天内黄色警告
- **读者积分**：归还书籍自动获得积分（每次归还 +10 积分）
- **到期续借**：支持借阅中书籍可续借 14 天
- **统计看板**：
  - 当前借阅中、已逾期、已归还、活跃读者统计
  - 积分排行榜
  - 近期借阅记录
- **读者管理**：新增、查看读者信息

## 🏗️ 技术架构

### 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| SvelteKit | 2.x | 全栈框架 |
| TypeScript | 5.x | 类型安全 |
| Prisma | 6.x | ORM |
| SQLite | - | 嵌入式数据库 |
| Vite | 6.x | 构建工具 |

### 项目结构

```
├── prisma/
│   ├── schema.prisma    # 数据模型定义
│   └── seed.ts        # 示例数据种子
├── src/
│   ├── lib/
│   │   ├── components/    # 共享组件
│   │   │   ├── Loading.svelte
│   │   │   ├── Empty.svelte
│   │   │   └── Error.svelte
│   │   └── prisma.ts     # Prisma 客户端
│   ├── routes/
│   │   ├── api/
│   │   │   ├── books/+server.ts          # 书籍 CRUD
│   │   │   ├── books/isbn/[isbn]/+server.ts  # ISBN 检索
│   │   │   ├── readers/+server.ts        # 读者 CRUD
│   │   │   ├── borrows/+server.ts          # 借阅记录 CRUD
│   │   │   ├── borrows/[id]/+server.ts  # 借阅操作
│   │   │   └── stats/+server.ts         # 统计数据
│   │   ├── borrows/+page.svelte    # 借阅管理页
│   │   ├── +layout.svelte      # 全局布局
│   │   └── +page.svelte        # 书籍入库页
│   └── app.html           # HTML 模板
│   └── app.d.ts         # 类型声明
├── .env                 # 环境变量
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

### 数据模型

```prisma
Book {
  id              String        @id @default(uuid())
  isbn            String        @unique
  title           String
  author          String
  publisher       String?
  coverImage      String?
  condition       BookCondition @default(GOOD)
  shelfLocation   String?
  stock           Int           @default(1)
  isAvailable     Boolean       @default(true)
  ...
}

Reader {
  id              String        @id @default(uuid())
  name            String
  phone           String        @unique
  email           String?
  points          Int           @default(0)
  isActive        Boolean       @default(true)
  ...
}

BorrowRecord {
  id              String        @id @default(uuid())
  bookId          String
  readerId        String
  borrowDate      DateTime      @default(now())
  dueDate         DateTime
  returnDate      DateTime?
  status          BorrowStatus  @default(BORROWED)
  lateFee         Float         @default(0)
  ...
}
```

## 📱 移动端适配

系统完全响应式设计，支持：

- 移动端导航栏适配
- 卡片式布局自适应
- 表单元素响应式排列
- 触摸友好的按钮尺寸

## ✨ 示例数据

系统预置了以下示例数据：

### 示例书籍：
1. 《百年孤独》- 加西亚·马尔克斯
2. 《活着》- 余华
3. 《设计模式》- Erich Gamma
4. 《三体》- 刘慈欣
5. 《解忧杂货店》- 东野圭吾

### 示例读者：
1. 张三 - 150 积分
2. 李四 - 80 积分
3. 王五 - 320 积分（活跃读者）
4. 赵六 - 0 积分（已停用）

### 示例借阅记录：
- 5 条借阅记录，包含：
  - 借阅中
  - 已逾期
  - 已归还

## 🎯 设计亮点

### 扫码键盘优先交互

- ISBN 输入框自动获得焦点
- 扫码枪扫码后自动填充输入框
- 按回车自动触发检索
- 表单字段自动聚焦

### 借阅状态流转

```
BORROWED (借阅中) → 到期自动检查 → OVERDUE (已逾期)
     ↓
  归还 → RETURNED (已归还) + 积分 +10
     ↓
  续借 → 延期 14 天
```

### 读者维度数据聚合

- 读者积分统计
- 借阅次数统计
- 积分排行榜
- 活跃/停用状态管理

### 小型实体店高效操作台

- 简洁直观的界面
- 关键数据一目了然
- 快速操作入口
- 移动端友好

## 🔧 常用命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview

# 数据库操作
npx prisma generate   # 生成客户端
npx prisma db push   # 同步数据库
npx prisma studio    # 打开数据库可视化
npx tsx prisma/seed.ts  # 执行种子数据
```

## 📝 注意事项

1. ISBN 检索功能目前使用模拟数据，实际部署时可对接真实的 ISBN 图书信息 API
2. 默认借阅期限为 14 天
3. 每次归还书籍，读者自动获得 10 积分
4. 逾期记录会在每次访问时自动检查并更新状态

## 📄 许可证

MIT License
