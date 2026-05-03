# 露营装备租赁与归还质检系统

基于 SvelteKit + TypeScript + Prisma + SQLite 的全栈露营装备租赁管理系统。

## 功能特性

### 页面1：装备套餐选择与租期日历页
- **装备与套餐双模式**：支持单品装备和优惠套餐两种选择方式
- **智能日历选择**：中文本地化日历，支持日期范围选择，过去日期不可选
- **租期冲突检测**：实时检测装备在所选日期是否已被预订，冲突日期高亮显示
- **库存联动**：装备状态自动更新，已出租、维修中、丢失状态清晰可见
- **实时租金计算**：根据租期自动计算租金和押金，套餐享折扣优惠
- **购物车管理**：支持添加/移除/修改数量，实时显示小计和总计
- **搜索与过滤**：按名称/描述搜索，按装备类型筛选
- **状态管理**：完整的 Loading / Empty / Error 状态展示

### 页面2：归还质检与维修损耗看板
- **进行中租赁**：查看当前进行中的租赁订单，显示用户信息、租期、租金、押金状态
- **装备检查清单**：标准化质检流程（外观检查、功能测试、配件完整性、清洁状况）
- **移动友好界面**：响应式设计，支持移动端现场质检操作
- **损坏报告提交**：
  - 详细损坏描述
  - 损坏程度分级（轻微/中等/严重/报废）
  - 预估维修费用
  - 照片上传（移动端可直接拍照）
  - 备注说明
- **智能赔付建议**：根据损坏程度自动生成赔付建议
- **维修状态管理**：
  - 待处理 → 维修中 → 已完成 / 已拒绝 状态流转
  - 维修完成自动将装备状态更新为可用
- **周转率分析**：
  - 租赁数量趋势图表
  - 收入趋势图表
  - 损坏报告统计
  - 损坏严重程度分布
  - 维修状态分布

## 技术栈

- **前端框架**：SvelteKit 2.x
- **语言**：TypeScript
- **样式**：TailwindCSS 4 + DaisyUI
- **ORM**：Prisma
- **数据库**：SQLite
- **日期处理**：date-fns
- **测试**：Vitest + Playwright
- **代码规范**：ESLint + Prettier

## 项目结构

```
camping-gear-rental-inspection/
├── prisma/
│   ├── schema.prisma    # 数据库模型定义
│   ├── seed.ts          # 示例数据种子
│   └── dev.db           # SQLite 数据库文件
├── src/
│   ├── lib/
│   │   ├── components/  # 可复用组件
│   │   │   ├── Loading.svelte        # 加载状态
│   │   │   ├── Empty.svelte          # 空状态
│   │   │   ├── Error.svelte          # 错误状态
│   │   │   ├── Toast.svelte          # 消息提示
│   │   │   ├── StatusBadge.svelte    # 状态标签
│   │   │   ├── Calendar.svelte       # 日历组件
│   │   │   └── CartSidebar.svelte    # 购物车侧边栏
│   │   ├── prisma.ts      # Prisma 客户端
│   │   ├── stores.ts      # Svelte 状态管理
│   │   ├── types.ts       # TypeScript 类型定义
│   │   └── utils.ts       # 工具函数
│   ├── routes/
│   │   ├── api/           # API 路由
│   │   │   ├── gear/+server.ts          # 装备管理
│   │   │   ├── packages/+server.ts      # 套餐管理
│   │   │   ├── rentals/+server.ts       # 租赁管理
│   │   │   ├── damages/+server.ts       # 损坏报告管理
│   │   │   ├── availability/+server.ts  # 可用性检查
│   │   │   └── stats/+server.ts         # 统计数据
│   │   ├── inspection/    # 归还质检页面
│   │   │   ├── +page.svelte
│   │   │   └── +page.server.ts
│   │   ├── +layout.svelte # 布局组件
│   │   ├── +page.svelte   # 主页（装备租赁）
│   │   └── +page.server.ts
│   ├── app.css            # 全局样式
│   ├── app.d.ts           # 类型声明
│   └── hooks.server.ts    # 服务端钩子
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## 数据模型

### 核心实体

- **User（用户）**：租赁者信息
- **GearItem（装备）**：单个可租赁装备
- **GearPackage（套餐）**：装备组合套餐，享折扣
- **PackageItem（套餐项目）**：套餐与装备的关联
- **Rental（租赁订单）**：租赁交易记录
- **RentalItem（租赁项目）**：订单中的装备明细
- **DamageReport（损坏报告）**：归还时的损坏记录

### 状态枚举

- **GearStatus**：AVAILABLE（可用）| RENTED（已出租）| IN_REPAIR（维修中）| LOST（丢失）
- **RentalStatus**：PENDING（待确认）| CONFIRMED（已确认）| ACTIVE（进行中）| RETURNED（已归还）| CANCELLED（已取消）
- **DamageSeverity**：MINOR（轻微）| MODERATE（中等）| SEVERE（严重）| CRITICAL（报废）
- **RepairStatus**：PENDING（待处理）| IN_PROGRESS（维修中）| COMPLETED（已完成）| DECLINED（已拒绝）

## 安装与运行

### 前置要求

- Node.js >= 18.0.0
- npm（随 Node.js 一起安装）

### 安装步骤

1. **安装依赖**：
```bash
npm install
```

2. **配置数据库**：
```bash
npx prisma generate
npx prisma db push
```

3. **填充示例数据**：
```bash
npx prisma db seed
```

4. **启动开发服务器**：
```bash
npm run dev
```

5. **打开浏览器访问**：
```
http://localhost:5173
```

### 其他命令

- **构建生产版本**：
```bash
npm run build
```

- **预览生产构建**：
```bash
npm run preview
```

- **类型检查**：
```bash
npm run check
```

- **运行测试**：
```bash
# 单元测试
npm run test:unit

# E2E 测试
npm run test
```

- **代码格式化**：
```bash
npm run lint
npm run format
```

## 界面风格

系统采用户外露营风格的界面设计：

- **主色调**：绿色系（#4ade80）- 代表自然、户外、环保
- **辅助色**：
  - 青色（#2dd4bf）- 代表水流、清新
  - 橙色（#f97316）- 代表篝火、温暖
- **中性色**：
  - 深灰（#1f2937）- 主要文字
  - 浅灰背景（#f9fafb）- 页面背景
- **状态色**：
  - 成功：绿色
  - 警告：橙色/黄色
  - 错误：红色
  - 信息：蓝色

## 业务流程

### 租赁流程
1. 用户浏览装备/套餐
2. 选择租期日期（日历）
3. 系统检查可用性并检测冲突
4. 将装备添加到购物车
5. 确认租赁订单
6. 支付押金
7. 装备状态更新为"已出租"

### 归还质检流程
1. 查看进行中的租赁订单
2. 点击"质检归还"
3. 逐项检查装备（外观、功能、配件、清洁）
4. 如发现损坏，提交损坏报告
   - 选择损坏程度
   - 填写描述
   - 上传照片
   - 系统生成赔付建议
5. 确认归还
6. 如有损坏，装备状态更新为"维修中"
7. 维修完成后，装备状态恢复为"可用"

## 核心功能实现

### 租期占用检测
- 创建订单前检查每个装备在所选日期范围的可用性
- 查询是否存在重叠的活跃租赁订单
- 冲突时返回具体的冲突订单信息
- 日历组件高亮显示冲突日期

### 库存联动
- 租赁创建成功后，装备状态自动更新
- 归还确认后，装备状态恢复为可用
- 提交损坏报告后，装备状态更新为维修中
- 维修完成后，装备状态自动恢复为可用

### 押金流程
- 订单创建时计算总押金金额
- 记录押金支付状态
- 归还时如无损坏，押金可退还
- 如有损坏，从押金中扣除维修/赔偿费用

### 移动端质检
- 响应式设计，适配手机和平板
- 大型点击区域，便于触屏操作
- 优化的表单布局
- 支持相机拍照上传损坏照片

## API 接口

### 装备管理
- `GET /api/gear` - 获取装备列表
- `POST /api/gear` - 创建新装备
- `GET /api/gear/[id]` - 获取单个装备详情
- `PUT /api/gear/[id]` - 更新装备信息
- `DELETE /api/gear/[id]` - 删除装备

### 套餐管理
- `GET /api/packages` - 获取套餐列表
- `POST /api/packages` - 创建新套餐
- `GET /api/packages/[id]` - 获取单个套餐详情
- `PUT /api/packages/[id]` - 更新套餐信息
- `DELETE /api/packages/[id]` - 删除套餐

### 租赁管理
- `GET /api/rentals` - 获取租赁订单列表
- `POST /api/rentals` - 创建新租赁订单
- `GET /api/rentals/[id]` - 获取单个订单详情
- `PUT /api/rentals/[id]` - 更新订单信息

### 损坏报告
- `GET /api/damages` - 获取损坏报告列表
- `POST /api/damages` - 创建损坏报告
- `GET /api/damages/[id]` - 获取单个报告详情
- `PUT /api/damages/[id]` - 更新报告信息

### 其他
- `GET /api/availability?gearId=...&startDate=...&endDate=...` - 检查装备可用性
- `GET /api/stats?months=6` - 获取统计数据

## 示例数据

种子数据包含以下内容：

### 装备 (12 件)
- 帐篷、睡袋、睡垫
- 露营灯、头灯
- 折叠桌、折叠椅
- 烤炉、炊具套装
- 登山包、登山杖
- 保温箱

### 套餐 (3 个)
- 家庭露营套餐（3-4人）
- 双人露营套餐
- 烧烤聚会套餐

### 用户 (3 个)
- 张三、李四、王五

### 租赁订单 (3 个)
- 1 个进行中订单
- 1 个已确认订单
- 1 个已归还订单

### 损坏报告 (2 个)
- 1 个已完成维修
- 1 个待处理

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request。
