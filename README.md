# 口腔门诊椅位排班与耗材管理系统

基于 **SolidStart + TypeScript + Prisma + SQLite** 的全栈口腔门诊管理系统，实现椅位排班、医生安排、耗材库存的统一工作台管理。

## 功能特性

### 页面1：患者预约与椅位排班页

- **时间轴排班**：直观的椅位时间轴视图，8:00-18:00 时间段可视化展示
- **医生筛选**：支持按医生筛选查看对应预约
- **治疗项目标签**：治疗项目彩色标签标识，快速识别
- **预约冲突检测**：创建预约时自动检测医生/椅位时间冲突并提示
- **候诊状态管理**：支持预约状态流转（已预约 → 候诊中 → 治疗中 → 已完成/已取消）
- **抽屉详情**：点击预约卡片查看完整详情

### 页面2：治疗耗材套餐扣减与低库存预警页

- **耗材套餐管理**：预定义治疗耗材组合套餐（检查套餐、补牙套餐、根管治疗套餐、拔牙套餐）
- **批次库存**：按批次管理耗材库存，先进先出扣减
- **库存扣减**：选择套餐一键扣减，支持关联预约
- **扣减明细**：记录每次扣减的详细信息（批次、数量、价格）
- **低库存预警**：实时显示低于预警线的耗材，高亮预警卡片
- **采购建议**：智能计算建议采购量（按预警线2倍计算）

### 通用特性

- **示例数据**：内置完整的示例数据（医生、椅位、患者、治疗项目、耗材、预约、扣减记录）
- **状态组件**：Loading、Empty、Error 三种状态组件
- **抽屉组件**：详情查看和表单操作使用抽屉式交互
- **SQLite 本地存储**：数据存储在 `prisma/dev.db` 文件

## 技术栈

- **框架**：SolidStart 1.0
- **语言**：TypeScript 5.0
- **ORM**：Prisma 6.0
- **数据库**：SQLite
- **样式**：Tailwind CSS 4.0

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库结构
npm run db:push
```

### 3. 填充示例数据

```bash
npm run db:seed
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

## 项目结构

```
.
├── prisma/
│   ├── dev.db           # SQLite 数据库文件
│   ├── schema.prisma    # 数据模型定义
│   └── seed.ts          # 示例数据种子
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Loading.tsx     # 加载状态
│   │   │   ├── Empty.tsx       # 空状态
│   │   │   └── Error.tsx       # 错误状态
│   │   ├── Nav.tsx             # 导航栏
│   │   └── Drawer.tsx          # 抽屉组件
│   ├── lib/
│   │   └── prisma.ts           # Prisma 客户端实例
│   ├── routes/
│   │   ├── api/
│   │   │   ├── appointments.ts  # 预约 API
│   │   │   ├── chairs.ts        # 椅位 API
│   │   │   ├── deductions.ts    # 扣减 API
│   │   │   ├── doctors.ts       # 医生 API
│   │   │   ├── patients.ts      # 患者 API
│   │   │   ├── supplies.ts      # 耗材 API
│   │   │   └── supply-packages.ts # 耗材套餐 API
│   │   ├── index.tsx       # 椅位排班页
│   │   └── supplies.tsx    # 耗材管理页
│   ├── styles/
│   │   └── app.css         # 全局样式
│   ├── entry-client.tsx    # 客户端入口
│   ├── entry-server.tsx    # 服务端入口
│   └── root.tsx            # 根组件
├── app.config.ts           # SolidStart 配置
├── package.json
└── tsconfig.json
```

## 数据模型

### 核心实体

- **Doctor**（医生）：姓名、职称、专长、颜色标识
- **Chair**（椅位）：名称、房间、位置
- **Patient**（患者）：姓名、电话、年龄、性别
- **Treatment**（治疗项目）：名称、编码、时长、价格、颜色
- **Appointment**（预约）：日期、时间、状态、关联医生/椅位/患者/治疗项目
- **Supply**（耗材）：名称、编码、单位、预警线
- **SupplyBatch**（耗材批次）：批次号、数量、价格、入库时间、有效期
- **SupplyPackage**（耗材套餐）：名称、关联治疗项目、包含耗材
- **DeductionLog**（扣减记录）：关联套餐/预约、总金额
- **DeductionItem**（扣减明细）：关联批次、扣减数量、价格

## API 接口

### 预约管理

- `GET /api/appointments` - 获取预约列表（支持 date、doctorId 参数过滤）
- `POST /api/appointments` - 创建预约（带冲突检测）
- `PUT /api/appointments?id=:id` - 更新预约状态

### 耗材管理

- `GET /api/supplies` - 获取耗材列表（带库存计算和低库存标记）
- `GET /api/supply-packages` - 获取耗材套餐列表
- `GET /api/deductions` - 获取扣减记录
- `POST /api/deductions` - 执行耗材扣减（FIFO 批次扣减）

### 基础数据

- `GET /api/doctors` - 获取医生列表
- `GET /api/chairs` - 获取椅位列表
- `GET /api/patients` - 获取患者列表
- `GET /api/treatments` - 获取治疗项目列表

## 示例数据说明

种子脚本会创建以下示例数据：

### 医生（4人）

- 张明医生（主任医师 · 口腔种植）
- 李华医生（副主任医师 · 口腔正畸）
- 王芳医生（主治医师 · 口腔修复）
- 刘强医生（住院医师 · 牙周病）

### 椅位（5台）

- 椅位 1-2（治疗室 A）
- 椅位 3-4（治疗室 B）
- 椅位 5（VIP 室）

### 治疗项目（7项）

- 常规检查、洗牙、补牙、根管治疗、拔牙、种植牙、正畸初诊

### 耗材套餐（4种）

- 常规检查套餐
- 补牙套餐
- 根管治疗套餐
- 拔牙套餐

### 预约（今日+明日）

- 今日：6 个预约（已完成、治疗中、候诊中、已预约）
- 明日：3 个预约

## 常用命令

```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 启动生产服务器
npm run start

# 生成 Prisma Client
npm run db:generate

# 推送数据库结构
npm run db:push

# 填充示例数据
npm run db:seed

# 打开 Prisma Studio
npm run db:studio
```

## 注意事项

1. **数据库文件**：SQLite 数据库位于 `prisma/dev.db`，如需重置可删除该文件后重新执行 `db:push` 和 `db:seed`
2. **示例数据**：每次执行 `db:seed` 会清空现有数据并重新填充
3. **Prisma Studio**：可使用 `npm run db:studio` 在浏览器中查看和编辑数据库数据
4. **库存扣减**：扣减操作使用先进先出（FIFO）策略，按批次入库顺序扣减

## 开发说明

### 新增 API 路由

在 `src/routes/api/` 目录下创建新的 `.ts` 文件，导出 GET/POST/PUT/DELETE 函数即可。

### 新增页面

在 `src/routes/` 目录下创建新的 `.tsx` 文件，SolidStart 会自动生成路由。

### 修改数据模型

1. 编辑 `prisma/schema.prisma`
2. 执行 `npm run db:push` 同步到数据库
3. 执行 `npm run db:generate` 生成新的 Prisma Client

## 许可证

MIT
