# 自由职业工时记录与发票管理系统

一个面向自由职业者的轻量级工时记录与发票开具管理系统，使用 SolidStart + TypeScript + Prisma + SQLite 技术栈构建。

## 功能特性

### 页面一：工时记录与每日工作日志

- **实时计时器**：一键启停计时器，实时更新工时
- **项目切换**：支持在多个项目间快速切换计时
- **手动补录**：支持手动补录历史工时记录
- **日历热力图**：可视化展示每日工时统计
- **周报汇总**：按周统计工时和预估收入，按项目分类展示

### 页面二：发票管理与回款追踪

- **客户信息模板**：管理客户开票信息，包括地址、税号、付款条款等
- **发票记录列表**：完整的发票管理列表，支持状态筛选
- **发票状态机**：支持草稿、已发送、已付款、已逾期、已取消五种状态
- **逾期应收标红**：已逾期的发票自动标红提醒
- **月度收入趋势图**：可视化展示已收款、待收款、已逾期金额趋势

### 通用特性

- **示例数据**：内置完整的示例数据，开箱即用
- **状态处理**：完善的 loading、empty、error 状态展示
- **响应式设计**：适配桌面和移动设备
- **TypeScript 支持**：完整的类型定义和类型安全

## 技术栈

- **前端框架**：SolidStart (SolidJS)
- **语言**：TypeScript
- **ORM**：Prisma
- **数据库**：SQLite
- **样式**：自定义 CSS (无额外框架依赖)

## 项目结构

```
freelance-invoice-time-tracker/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   ├── seed.ts            # 示例数据种子
│   └── dev.db             # SQLite 数据库文件 (运行后生成)
├── src/
│   ├── components/
│   │   ├── CalendarHeatmap.tsx    # 日历热力图组件
│   │   ├── ClientCard.tsx         # 客户信息卡片组件
│   │   ├── CreateInvoiceModal.tsx # 新建发票模态框
│   │   ├── EmptyState.tsx         # 空状态组件
│   │   ├── ErrorState.tsx         # 错误状态组件
│   │   ├── InvoiceList.tsx        # 发票列表组件
│   │   ├── LoadingState.tsx       # 加载状态组件
│   │   ├── ManualEntryModal.tsx   # 手动补录工时模态框
│   │   ├── RevenueChart.tsx       # 收入趋势图组件
│   │   ├── TimeEntryList.tsx      # 工时记录列表组件
│   │   ├── Timer.tsx               # 计时器组件
│   │   └── WeeklySummary.tsx      # 周报汇总组件
│   ├── lib/
│   │   ├── db.ts           # 数据库连接
│   │   └── utils.ts        # 工具函数
│   ├── routes/
│   │   ├── api/
│   │   │   ├── clients.ts      # 客户 API
│   │   │   ├── invoices.ts     # 发票 API
│   │   │   ├── projects.ts     # 项目 API
│   │   │   └── time-entries.ts # 工时记录 API
│   │   ├── index.tsx       # 工时记录页面
│   │   ├── invoices.tsx    # 发票管理页面
│   │   └── about.tsx       # 关于页面 (示例)
│   ├── app.css             # 全局样式
│   ├── app.tsx             # 应用入口
│   ├── entry-client.tsx    # 客户端入口
│   ├── entry-server.tsx    # 服务端入口
│   └── types.ts            # TypeScript 类型定义
├── .env                    # 环境变量
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

项目已配置好 Prisma 和 SQLite，运行以下命令同步数据库 schema：

```bash
npm run db:push
```

### 3. 填充示例数据

```bash
npm run db:seed
```

这将创建：
- 3 个示例项目
- 3 个示例客户
- 多个工时记录
- 5 张不同状态的发票 (草稿、已发送、已付款、已逾期)

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可使用系统。

## 数据模型

### Project (项目)

- `id`: 唯一标识
- `name`: 项目名称
- `color`: 项目颜色 (用于区分)
- `hourlyRate`: 小时费率
- `description`: 项目描述

### TimeEntry (工时记录)

- `id`: 唯一标识
- `projectId`: 关联项目
- `startTime`: 开始时间
- `endTime`: 结束时间
- `duration`: 时长 (分钟)
- `notes`: 备注

### Client (客户)

- `id`: 唯一标识
- `name`: 客户名称
- `email`: 邮箱
- `phone`: 电话
- `address`: 地址
- `taxId`: 税号
- `paymentTerms`: 付款条款 (天数)

### Invoice (发票)

- `id`: 唯一标识
- `invoiceNumber`: 发票编号 (唯一)
- `clientId`: 关联客户
- `projectId`: 关联项目 (可选)
- `issueDate`: 开票日期
- `dueDate`: 到期日期
- `amount`: 金额
- `status`: 状态 (DRAFT/SENT/PAID/OVERDUE/CANCELLED)
- `paymentDate`: 付款日期

## 核心功能说明

### 计时器

- 选择项目后点击"开始计时"
- 计时器实时更新，每秒刷新
- 点击"停止计时"后自动保存工时记录
- 不允许在计时过程中切换项目

### 手动补录工时

- 点击"手动补录"按钮
- 选择项目、日期、开始/结束时间
- 可选填写备注
- 提交后自动计算时长并保存

### 发票状态流转

```
DRAFT (草稿) → SENT (已发送) → PAID (已付款)
                          ↘
                           OVERDUE (已逾期) - 到期日超过当前日期
```

- 草稿状态可以发送
- 已发送状态可以标记为已付款
- 已逾期状态可以标记为已付款

### 统计可视化

系统提供多种可视化统计：

1. **工时热力图**：按日期展示工时多少，颜色越深表示工时越长
2. **周报汇总**：
   - 总工时和预估收入
   - 按星期分布的柱状图
   - 按项目分类的详细统计
3. **收入趋势图**：近6个月的收入情况，区分已收款、待收款、已逾期
4. **客户卡片**：展示每个客户的已收款、待收款、已逾期金额

## 状态处理

### Loading (加载中)

- 数据请求过程中显示旋转加载动画
- 页面级和组件级都有加载状态

### Empty (空状态)

- 无数据时显示友好的空状态提示
- 包含标题、描述和引导操作

### Error (错误状态)

- API 请求失败时显示错误信息
- 提供重试按钮

## 构建部署

### 构建生产版本

```bash
npm run build
```

### 启动生产服务器

```bash
npm run start
```

## 扩展建议

### 添加更多功能

1. **项目管理**：添加项目 CRUD 页面
2. **客户管理**：添加客户 CRUD 页面
3. **数据导出**：支持导出工时记录和发票为 CSV/Excel
4. **PDF 生成**：支持生成发票 PDF 文件
5. **邮件发送**：支持通过邮件发送发票
6. **数据备份**：添加 SQLite 数据库备份功能

### 样式增强

可以考虑引入以下 CSS 框架：

- Tailwind CSS：功能类优先的 CSS 框架
- Pico CSS：轻量级语义化 CSS 框架

## License

MIT
