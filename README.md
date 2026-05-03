# 社区可回收物上门预约与积分兑换系统

一个基于 Next.js + TypeScript + Prisma + SQLite 的全栈社区回收预约管理系统。

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **编程语言**: TypeScript
- **样式框架**: Tailwind CSS
- **ORM**: Prisma
- **数据库**: SQLite

## 功能特性

### 页面1: 回收品类选择与上门时段预约页 (`/`)
- ✅ **品类卡片选择**: 8种回收品类，带图标和积分单价显示
- ✅ **重量预估**: 支持自定义物品重量，实时计算预估积分
- ✅ **地址管理**: 支持新增、选择默认地址
- ✅ **预约日历**: 7天日期选择，时段占用提示
- ✅ **时段占用提示**: 显示剩余名额，约满时段不可选
- ✅ **四步流程**: 选品类 → 选地址 → 选时间 → 确认预约
- ✅ **移动端表单**: 响应式设计，适配手机端

### 页面2: 回收员派单与积分兑换看板 (`/dashboard`)
- ✅ **订单状态流转**: 待派单 → 已派单 → 进行中 → 已完成
- ✅ **路线分组**: 按楼栋分组显示订单，方便路线规划
- ✅ **统计看板**: 总订单、待派单、进行中、已完成统计
- ✅ **高频操作列表**: 派单、开始回收、完成回收、异常备注
- ✅ **积分余额**: 显示当前可用积分
- ✅ **积分规则可视化**: 8种品类的积分单价展示
- ✅ **兑换商品**: 可用积分兑换生活用品
- ✅ **积分记录**: 积分收入和支出明细

### 状态处理
- ✅ **Loading 状态**: 数据加载时显示加载动画
- ✅ **Empty 状态**: 无数据时显示空状态提示
- ✅ **Error 状态**: 错误时显示错误信息和重试按钮

## 数据库设计

### 主要模型
- **User**: 用户表（居民/回收员）
- **Address**: 地址表
- **Category**: 回收品类表
- **TimeSlot**: 预约时段表
- **Order**: 订单表
- **OrderItem**: 订单明细表
- **PointsHistory**: 积分历史表
- **ExchangeItem**: 兑换商品表
- **ExchangeRecord**: 兑换记录表

## SQLite 使用说明

本项目使用 SQLite 作为数据库，**无需单独启动数据库服务**，SQLite 以文件形式存储在项目目录中。

- 数据库文件位置: `prisma/dev.db`
- 完全无需配置数据库服务器，开箱即用
- Prisma 会自动处理数据库连接

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 同步数据库结构
npm run prisma:push

# 填充示例数据
npm run prisma:seed
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问地址:
- 居民预约页面: http://localhost:3000/
- 回收管理看板: http://localhost:3000/dashboard

### 4. 查看数据库

可以使用 Prisma Studio 可视化查看和编辑数据库：

```bash
npm run prisma:studio
```

然后访问 http://localhost:5555

## 项目结构

```
community-recycle-pickup-console/
├── prisma/
│   ├── schema.prisma    # 数据模型定义
│   └── seed.ts          # 数据库种子文件（示例数据）
├── src/
│   ├── app/
│   │   ├── api/         # API 路由
│   │   │   ├── categories/
│   │   │   ├── timeslots/
│   │   │   ├── orders/
│   │   │   ├── addresses/
│   │   │   ├── users/
│   │   │   ├── points/
│   │   │   ├── exchange-items/
│   │   │   └── collectors/
│   │   ├── dashboard/   # 回收管理看板页面
│   │   ├── globals.css  # 全局样式
│   │   ├── layout.tsx   # 根布局
│   │   └── page.tsx     # 居民预约页面
│   ├── components/      # 共享组件
│   │   ├── Badge.tsx    # 状态标签
│   │   ├── Button.tsx   # 按钮组件
│   │   ├── Card.tsx     # 卡片组件
│   │   ├── Empty.tsx    # 空状态
│   │   ├── ErrorState.tsx # 错误状态
│   │   ├── Input.tsx    # 输入框组件
│   │   ├── Loading.tsx  # 加载状态
│   │   └── Modal.tsx    # 弹窗组件
│   ├── hooks/           # 自定义 Hooks
│   │   └── useFetch.ts  # 数据获取 Hook
│   └── lib/             # 工具函数
│       ├── prisma.ts    # Prisma 客户端
│       └── utils.ts     # 工具函数
├── .env                 # 环境变量
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## API 接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/categories` | GET | 获取回收品类列表 |
| `/api/timeslots` | GET | 获取预约时段 |
| `/api/orders` | GET/POST | 获取/创建订单 |
| `/api/orders/[id]` | GET/PATCH/DELETE | 订单详情/更新/取消 |
| `/api/addresses` | GET/POST | 获取/添加地址 |
| `/api/points` | GET | 获取积分记录 |
| `/api/exchange-items` | GET | 获取兑换商品 |
| `/api/collectors` | GET | 获取回收员列表 |

## 示例数据

种子文件会创建以下示例数据：

### 回收品类 (8种)
- 废纸 (📄): 0.5 积分/kg
- 塑料 (🥤): 1.0 积分/kg
- 金属 (🥫): 1.5 积分/kg
- 玻璃 (🍾): 0.8 积分/kg
- 电子产品 (📱): 2.0 积分/kg
- 纺织品 (👕): 0.6 积分/kg
- 厨余垃圾 (🍎): 0.3 积分/kg
- 有害垃圾 (⚠️): 3.0 积分/kg

### 用户
- 张三 (居民)
- 李四 (居民)
- 王回收 (回收员)
- 赵回收 (回收员)

### 预约时段
包含今天、明天、后天的时段，部分时段已约满

### 兑换商品
- 洗衣液 (20积分)
- 环保袋 (10积分)
- 抽纸 (15积分)
- 洗洁精 (25积分)
- 垃圾袋 (12积分)

## 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 代码检查
npm run lint

# Prisma 相关
npm run prisma:generate   # 生成 Prisma 客户端
npm run prisma:push       # 同步数据库结构
npm run prisma:seed       # 填充示例数据
npm run prisma:studio     # 打开数据库可视化工具
```

## 注意事项

1. **SQLite 数据库**: 数据库文件存储在 `prisma/dev.db`，删除该文件即可重置数据库
2. **示例用户**: 种子文件会创建示例用户，实际项目中需要接入认证系统
3. **移动端适配**: 页面已针对移动端优化，建议在手机或手机模拟器上测试
4. **积分计算**: 积分根据重量动态计算，完成订单后自动累加到用户账户

## 许可证

MIT License
