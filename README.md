# 🎸 乐队排练室预约与设备损耗记录系统

一个现代化的乐队排练室预约管理系统，使用 SvelteKit + TypeScript + Prisma + SQLite 技术栈构建。

## ✨ 功能特性

### 📅 房间时段预约与费用预估
- **房间筛选**: 支持选择不同的排练室（主排练室 A/B、小排练室 C）
- **时段拖选**: 直观的时间网格，支持点击选择开始和结束时间
- **乐队资料**: 显示乐队详细信息，包括成员、联系人、押金状态
- **价格联动**: 实时计算预约费用，基于房间单价和预约时长
- **冲突提示**: 自动检测时段冲突，防止重复预约
- **预约列表**: 查看指定日期的所有预约记录

### 🎛️ 设备借用清单与维修记录
- **设备状态卡**: 以卡片形式展示所有设备，显示状态、品牌、位置等信息
- **借还登记**: 支持设备借出和归还操作，记录借用时间和状态
- **维修记录**: 管理设备维修流程，支持上报维修、状态更新、费用记录
- **损坏责任**: 记录设备损坏情况，标记责任方和预估费用
- **状态筛选**: 支持按设备状态（可借用/使用中/维护中/已损坏）筛选
- **类型筛选**: 支持按设备类型（吉他/贝斯/鼓组/键盘/音箱/麦克风等）筛选

### 🎨 设计特色
- **年轻化控制台**: 采用渐变紫色主题，现代化卡片设计
- **响应式布局**: 适配桌面和移动设备
- **状态提示**: 完整的 loading/empty/error 状态处理
- **示例数据**: 内置 3 个房间、3 个乐队、7 个设备、3 个预约、2 个维修记录等示例数据

## 🛠️ 技术栈

- **前端框架**: SvelteKit 2.0
- **编程语言**: TypeScript
- **数据库**: SQLite
- **ORM**: Prisma
- **开发工具**: Vite, ESLint, Prettier
- **测试框架**: Vitest, Playwright

## 📦 项目结构

```
band-rehearsal-room-booking/
├── prisma/
│   ├── schema.prisma    # 数据库模型定义
│   ├── seed.ts          # 数据库种子数据
│   └── dev.db           # SQLite 数据库文件（运行后生成）
├── src/
│   ├── routes/
│   │   ├── api/
│   │   │   ├── rooms/+server.ts      # 房间 API
│   │   │   ├── bands/+server.ts      # 乐队 API
│   │   │   ├── bookings/+server.ts   # 预约 API
│   │   │   ├── equipment/+server.ts  # 设备 API
│   │   │   ├── loans/+server.ts      # 借用记录 API
│   │   │   └── repairs/+server.ts    # 维修记录 API
│   │   ├── equipment/
│   │   │   ├── +page.server.ts        # 设备页面服务端加载
│   │   │   └── +page.svelte           # 设备管理页面
│   │   ├── +page.server.ts            # 预约页面服务端加载
│   │   ├── +page.svelte               # 预约管理页面
│   │   └── +layout.svelte             # 根布局组件
│   ├── app.d.ts                        # 类型定义
│   └── hooks.server.ts                 # 服务器钩子（Prisma 客户端）
├── package.json
├── svelte.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 生成 Prisma 客户端
npm run prisma:generate

# 创建数据库迁移
npm run prisma:migrate

# 填充示例数据
npm run prisma:seed
```

### 3. 启动开发服务器

```bash
npm run dev
```

然后在浏览器中访问 http://localhost:5173

### 4. 查看数据库（可选）

```bash
npm run prisma:studio
```

这将启动 Prisma Studio，可以在浏览器中查看和编辑数据库数据。

## 📋 数据库模型

### 核心实体

1. **Room (房间)**: 排练室信息，包含名称、容量、单价、设备列表
2. **Band (乐队)**: 乐队信息，包含成员、联系人、押金金额
3. **Booking (预约)**: 预约记录，关联房间和乐队，包含时段和费用
4. **Equipment (设备)**: 乐器和设备信息，包含类型、品牌、状态
5. **EquipmentLoan (设备借用)**: 设备借用记录，关联设备、乐队和预约
6. **RepairRecord (维修记录)**: 设备维修记录，包含问题描述、费用、责任方
7. **DamageRecord (损坏记录)**: 设备损坏记录，关联借用记录，包含预估费用

### 枚举类型

- **BookingStatus**: PENDING（待确认）、CONFIRMED（已确认）、CANCELLED（已取消）、COMPLETED（已完成）
- **EquipmentStatus**: AVAILABLE（可借用）、IN_USE（使用中）、MAINTENANCE（维护中）、DAMAGED（已损坏）、LOST（已丢失）
- **EquipmentType**: GUITAR、BASS、DRUM、KEYBOARD、AMPLIFIER、MICROPHONE、MIXER、EFFECTS、CABLE、OTHER
- **LoanStatus**: CHECKED_OUT（已借出）、RETURNED（已归还）、OVERDUE（已逾期）、DAMAGED（有损坏）
- **RepairStatus**: PENDING（待处理）、IN_PROGRESS（维修中）、COMPLETED（已完成）、CANCELLED（已取消）
- **DamageStatus**: REPORTED（已上报）、ASSESSING（评估中）、RESOLVED（已解决）、WAIVING（待确认）

## 🔧 可用命令

| 命令 | 描述 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |
| `npm run check` | 运行类型检查 |
| `npm run lint` | 运行代码检查 |
| `npm run format` | 格式化代码 |
| `npm run test` | 运行单元测试 |
| `npm run test:e2e` | 运行端到端测试 |
| `npm run prisma:generate` | 生成 Prisma 客户端 |
| `npm run prisma:migrate` | 创建/运行数据库迁移 |
| `npm run prisma:seed` | 填充数据库种子数据 |
| `npm run prisma:studio` | 启动 Prisma Studio |

## 📱 使用指南

### 预约管理页面

1. **选择日期**: 使用日期选择器选择要预约的日期
2. **选择房间**: 从下拉列表中选择排练室
3. **选择乐队**: 选择预约的乐队，会显示乐队详细信息和押金状态
4. **选择时段**: 在时间网格上点击开始时间，再点击结束时间来选择时段
   - 红色时段表示已被预约
   - 紫色时段表示已选择
   - 系统会自动检测冲突并提示
5. **确认预约**: 选择完成后点击"确认预约"按钮，在弹窗中确认信息后提交

### 设备管理页面

#### 设备清单标签页
- **筛选设备**: 使用状态和类型筛选器过滤设备
- **查看详情**: 点击设备卡片上的"查看详情"按钮查看完整信息和历史记录
- **借出设备**: 点击"借出"按钮或顶部"新增借用"按钮创建设备借用记录
- **上报维修**: 点击顶部"上报维修"按钮创建维修记录

#### 借用记录标签页
- 查看所有设备借用记录
- 对"已借出"状态的记录可以点击"确认归还"

#### 维修记录标签页
- 查看所有设备维修记录
- 可以更新维修状态（开始维修/标记完成/取消）

## 🎯 示例数据

系统内置了以下示例数据：

### 房间
1. **主排练室 A**: 容量 8 人，¥150/小时，配备专业鼓组、音箱等全套设备
2. **主排练室 B**: 容量 6 人，¥120/小时，中型排练室
3. **小排练室 C**: 容量 3 人，¥60/小时，适合个人练习

### 乐队
1. **午夜摇滚乐队**: 4 人乐队，押金 ¥2000
2. **回声乐队**: 3 人乐队，押金 ¥1000
3. **爵士三重奏**: 3 人乐队，押金 ¥1500

### 设备
- Fender Stratocaster 吉他、Gibson Les Paul 吉他、Music Man StingRay 贝斯
- Yamaha Stage Custom 鼓组、Marshall JCM800 音箱、Roland RD-2000 键盘
- Shure SM58 麦克风等 7 台设备

### 预约
- 明天 14:00-17:00 午夜摇滚乐队（主排练室 A）- 已确认
- 明天 19:00-22:00 回声乐队（主排练室 B）- 待确认
- 后天 10:00-13:00 爵士三重奏（主排练室 A）- 已确认

### 维修记录
- Marshall JCM800 音箱：输出有杂音（维修中，费用 ¥300）
- Shure SM58 麦克风：网罩凹陷（待处理，费用 ¥50）

## 🤝 开发指南

### 添加新的 API 端点
1. 在 `src/routes/api/` 目录下创建新文件夹
2. 创建 `+server.ts` 文件，实现 GET/POST/PATCH/DELETE 等方法
3. 使用 `locals.prisma` 访问数据库

### 创建新页面
1. 在 `src/routes/` 目录下创建新文件夹
2. 创建 `+page.svelte` 实现页面组件
3. 可选：创建 `+page.server.ts` 实现服务端数据加载

### 修改数据库模型
1. 编辑 `prisma/schema.prisma` 文件
2. 运行 `npm run prisma:migrate` 创建迁移
3. 运行 `npm run prisma:generate` 重新生成客户端

## 📝 注意事项

1. **数据库文件**: SQLite 数据库文件位于 `prisma/dev.db`，请确保该文件有读写权限
2. **种子数据**: 每次运行 `npm run prisma:seed` 会清空现有数据并重新填充
3. **时间格式**: 系统使用本地时间，但存储时转换为 ISO 格式
4. **押金抵扣**: 当前版本押金状态仅作显示，未实现自动抵扣功能

## 🐛 问题反馈

如遇到问题或有改进建议，请提交 Issue 或联系开发团队。

## 📄 许可证

MIT License
