# 废品回收站过磅结算系统

一个基于 Nuxt 3 + TypeScript + Prisma + PostgreSQL 的全栈废品回收站实时过磅价格公示与支付系统。

## 技术栈

- **前端框架**: Nuxt 3 (Vue 3)
- **编程语言**: TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **样式**: 自定义 CSS

## 功能特性

### 页面1：当日价格配置
- **品类价格卡**: 以卡片形式展示各类废料当日单价，包含品类名称、编码、单位、价格等信息
- **阶梯返利规则**: 支持配置不同重量区间的返利规则（每公斤返利或固定金额返利）
- **批量调整**: 支持按固定价格、按比例调整、按金额调整三种方式批量更新价格
- **价格生效时间**: 支持设置价格生效日期，灵活应对市场价格变动

### 页面2：过磅重量同步与结算
- **实时重量显示**: 模拟地磅称重数据实时显示（可对接真实地磅设备）
- **一键设置皮重/毛重**: 快速将当前显示重量设置为皮重或毛重
- **自动结算明细**: 自动计算净重、基础金额、返利金额、应付金额
- **结算单生成**: 录入客户信息、支付方式，一键生成结算单
- **打印预览**: 专业的结算单模板，支持打印预览和导出
- **历史记录**: 完整的过磅记录和结算历史查询，支持按日期范围筛选

### 其他特性
- **大数字展示**: 使用专业的金额格式化，支持大额交易显示
- **低延迟状态反馈**: loading/empty/error 三种状态完整覆盖
- **高频门店操作界面**: 简洁直观的操作界面，支持快速录入和结算
- **示例数据**: 内置废料品类和价格配置示例数据

## 项目结构

```
scrap-yard-weigh-pay-console/
├── app/
│   ├── app.vue              # 主应用入口
│   └── pages/
│       ├── index.vue        # 首页/仪表板
│       ├── price-config.vue # 价格配置页面
│       └── weighing.vue     # 过磅结算页面
├── prisma/
│   ├── schema.prisma        # 数据库模型定义
│   └── seed.ts              # 示例数据种子文件
├── server/
│   ├── api/                 # API 路由
│   │   ├── categories.get.ts
│   │   ├── price-configs.get.ts
│   │   ├── price-configs.post.ts
│   │   ├── price-configs/batch.post.ts
│   │   ├── weighing-records.get.ts
│   │   ├── weighing-records.post.ts
│   │   ├── settlements.get.ts
│   │   ├── settlements.post.ts
│   │   └── settlements/[id].put.ts
│   └── utils/
│       └── prisma.ts        # Prisma 客户端实例
├── types/
│   └── index.ts             # TypeScript 类型定义
├── utils/
│   └── format.ts            # 工具函数（格式化、计算等）
├── components/
│   ├── Loading.vue          # 加载状态组件
│   ├── Empty.vue            # 空状态组件
│   └── ErrorState.vue       # 错误状态组件
├── assets/
│   └── css/
│       └── main.css         # 全局样式
├── nuxt.config.ts           # Nuxt 配置
├── tsconfig.json            # TypeScript 配置
└── package.json             # 项目依赖
```

## 数据库模型

### ScrapCategory (废料品类)
- `id`: 唯一标识
- `name`: 品类名称（如：废铁、废铜）
- `code`: 品类编码（如：IRON, COPPER）
- `unit`: 计量单位（默认：kg）
- `status`: 状态（ACTIVE/INACTIVE）
- `displayOrder`: 显示顺序

### PriceConfig (价格配置)
- `id`: 唯一标识
- `categoryId`: 关联品类ID
- `basePrice`: 基础单价
- `effectiveDate`: 生效日期
- `isActive`: 是否激活

### RebateRule (返利规则)
- `id`: 唯一标识
- `priceConfigId`: 关联价格配置ID
- `minWeight`: 最小重量
- `maxWeight`: 最大重量（可选，空表示不限）
- `rebateAmount`: 返利金额
- `rebateType`: 返利类型（per_kg: 每公斤, fixed: 固定金额）

### WeighingRecord (过磅记录)
- `id`: 唯一标识
- `recordNo`: 过磅单号
- `categoryId`: 品类ID
- `priceConfigId`: 价格配置ID
- `vehicleNo`: 车牌号
- `driverName`: 司机姓名
- `tareWeight`: 皮重
- `grossWeight`: 毛重
- `netWeight`: 净重
- `unitPrice`: 单价
- `totalAmount`: 基础金额
- `rebateAmount`: 返利金额
- `finalAmount`: 应付金额
- `weighingTime`: 过磅时间
- `operatorName`: 操作员
- `status`: 状态

### Settlement (结算单)
- `id`: 唯一标识
- `settlementNo`: 结算单号
- `recordId`: 关联过磅记录ID
- `customerName`: 客户姓名
- `customerPhone`: 联系电话
- `idCardNo`: 身份证号
- `bankName`: 开户银行
- `bankAccount`: 银行账号
- `totalWeight`: 总重量
- `totalAmount`: 总金额
- `rebateAmount`: 返利金额
- `finalAmount`: 应付金额
- `paymentMethod`: 支付方式（cash: 现金, bank: 转账, wechat: 微信, alipay: 支付宝）
- `status`: 状态（DRAFT: 草稿, CONFIRMED: 已确认, PAID: 已付款, CANCELLED: 已取消）

## 快速开始

### 前置要求
- Node.js >= 18.0.0
- PostgreSQL >= 12.0
- npm 或其他包管理器

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **配置数据库连接**

创建 `.env` 文件（已存在），修改数据库连接字符串：
```env
DATABASE_URL="postgresql://用户名:密码@localhost:5432/数据库名?schema=public"
```

3. **初始化数据库**

确保 PostgreSQL 服务已启动，然后执行：
```bash
# 生成 Prisma 客户端
npm run db:generate

# 同步数据库结构
npm run db:push
```

4. **导入示例数据**
```bash
npm run db:seed
```

示例数据包含：
- 6 种废料品类：废铁、废铜、废铝、不锈钢、废纸、废塑料
- 对应品类的当日价格配置
- 阶梯返利规则

5. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:3000 即可使用系统。

### 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 生成 Prisma 客户端
npm run db:generate

# 同步数据库结构
npm run db:push

# 执行数据迁移
npm run db:migrate:dev

# 打开 Prisma Studio（数据库可视化工具）
npm run db:studio

# 导入示例数据
npm run db:seed
```

## 使用说明

### 价格配置页面

1. **查看当日价格**
   - 页面默认显示当日生效的所有品类价格
   - 每个价格卡显示品类名称、编码、单价、生效日期
   - 可查看阶梯返利规则详情

2. **编辑价格配置**
   - 点击价格卡上的「编辑」按钮
   - 修改单价、阶梯返利规则
   - 设置生效日期
   - 保存修改

3. **批量调整价格**
   - 点击「批量调整价格」按钮
   - 选择调整方式：
     - 固定价格：将选中品类设置为统一价格
     - 按比例调整：按百分比上涨或下跌（如：10 表示上涨10%，-5 表示下跌5%）
     - 按金额调整：每公斤上涨或下跌固定金额（如：0.5 表示每公斤上涨0.5元）
   - 选择需要调整的品类
   - 设置生效日期
   - 确认保存

### 过磅结算页面

1. **新建过磅记录**
   - 使用「模拟称重」功能模拟地磅数据（实际使用时对接真实地磅）
   - 点击「设置皮重」记录车辆空车重量
   - 点击「设置毛重」记录车辆载货重量
   - 选择废料品类（自动显示当前单价）
   - 填写车牌号、司机姓名、操作员等信息
   - 系统自动计算：净重 = 毛重 - 皮重，金额 = 净重 × 单价 + 返利
   - 点击「保存过磅记录」

2. **生成结算单**
   - 在右侧历史记录列表中找到需要结算的记录
   - 点击「结算」按钮
   - 填写客户信息：姓名、电话、身份证号
   - 选择支付方式：现金、银行转账、微信支付、支付宝
   - 如选择银行转账，需填写开户银行和银行账号
   - 点击「生成结算单」
   - 可点击「打印预览」查看结算单格式

3. **查看历史记录**
   - 右侧列表显示所有过磅记录
   - 使用日期筛选器查询指定时间段的记录
   - 每条记录显示：过磅单号、品类、净重、金额、结算状态、操作时间
   - 点击「详情」查看记录详情
   - 使用分页控件浏览更多记录

## 状态处理

系统完整实现了三种状态组件：

### Loading (加载状态)
- 显示旋转加载动画
- 自定义加载文字提示
- 用于数据请求过程中的状态展示

### Empty (空状态)
- 友好的空数据提示
- 支持自定义提示文字
- 可添加操作按钮（如：添加数据）

### Error (错误状态)
- 清晰的错误提示
- 支持自定义错误标题和详情
- 可添加重试按钮

## 大数字处理

系统使用专业的数字格式化处理：

```typescript
// 金额格式化
formatCurrency(12345.67)  // "¥12,345.67"

// 重量格式化
formatWeight(1234.56)    // "1,234.56 kg"

// 大数字简写
formatLargeNumber(12345678)  // "1234.57 万"
formatLargeNumber(1234567890) // "12.35 亿"
```

## 支付方式

支持多种支付方式：
- **现金 (cash)**: 现场现金支付
- **银行转账 (bank)**: 银行转账支付，需记录开户银行和账号
- **微信支付 (wechat)**: 微信转账
- **支付宝 (alipay)**: 支付宝转账

## 结算单模板

结算单包含以下信息：
- 基本信息：结算单号、过磅单号、过磅时间、客户姓名、联系电话、支付方式
- 过磅明细：品类、皮重、毛重、净重、单价、金额
- 结算金额：基础金额、返利金额、应付金额
- 签字区域：操作员签字、客户签字、结算日期

## 后续扩展建议

1. **对接真实地磅设备**
   - 通过串口或网络协议读取地磅数据
   - 实现自动称重和数据录入

2. **用户权限管理**
   - 添加管理员、操作员等角色
   - 实现登录认证和权限控制

3. **数据报表功能**
   - 日/周/月销售报表
   - 品类销售统计
   - 客户交易统计

4. **移动端适配**
   - 优化移动端界面
   - 支持手机端操作

5. **支付接口集成**
   - 集成微信支付、支付宝 API
   - 实现在线支付功能

## 技术亮点

1. **全栈 TypeScript**: 前后端统一使用 TypeScript，类型安全
2. **Prisma ORM**: 现代化的数据库访问工具，类型安全的查询
3. **Nuxt 3**: 最新的 Vue 全栈框架，支持 SSR/SSG
4. **组件化设计**: Loading/Empty/Error 状态组件复用
5. **响应式布局**: 适配不同屏幕尺寸
6. **实时计算**: 重量、金额自动实时计算
7. **事务处理**: 关键操作使用数据库事务保证数据一致性

## License

MIT

## 联系方式

如有问题或建议，请提交 Issue 或 PR。
