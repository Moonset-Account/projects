# 少儿舞蹈机构课包消耗与考勤提醒系统

一个基于 Nuxt 3 + TypeScript + Prisma + SQLite 的全栈少儿舞蹈机构管理系统。

## 功能特性

### 📋 学员课包档案与剩余课时页（首页）
- **学员管理**：查看所有学员信息，支持姓名/家长姓名搜索和班级筛选
- **课包管理**：
  - 课包购买记录展示
  - 自动扣课机制（考勤时自动扣除课时）
  - 剩余课时进度条可视化
  - 续费提醒（剩余课时不足时高亮显示）
- **请假登记**：快速为学员登记请假信息
- **补课标记**：记录学员补课安排
- **数据摘要卡**：
  - 在籍学员总数
  - 有效课包数量
  - 即将到期课包（7天内）
  - 本月出勤率

### 📊 班级点名与出勤趋势看板
- **班级筛选**：快速切换不同班级进行点名
- **移动端高效点名**：
  - 三个大按钮快速标记（出勤/缺勤/请假）
  - 一键全部出勤功能
  - 实时统计已点名数量
- **时间范围筛选**：支持本周/本月/本季度/本年数据查看
- **数据摘要卡**：
  - 今日应到人数
  - 已到人数
  - 缺勤人数
  - 请假人数
- **缺勤排行**：展示缺勤次数最多的学员TOP5
- **出勤趋势**：可视化展示每周出勤/缺勤数据
- **家长通知状态**：显示通知发送状态（已通知/待通知/发送失败）

### 🔧 核心功能
- **自动扣课**：学员出勤时自动从有效课包中扣除课时
- **角色视图差异**：
  - 移动端：底部导航栏，大按钮操作
  - 桌面端：左侧边栏导航，更多空间展示数据
- **Loading/Empty/Error 状态**：所有页面都有完善的状态处理
- **示例数据**：内置种子脚本，一键生成演示数据

## 技术栈

- **前端框架**：Nuxt 3 + Vue 3
- **编程语言**：TypeScript
- **UI 组件库**：@nuxt/ui
- **ORM**：Prisma 7
- **数据库**：SQLite
- **数据库适配器**：@prisma/adapter-libsql

## 项目结构

```
kids-dance-tuition-attendance/
├── app/
│   ├── pages/
│   │   ├── index.vue          # 学员课包档案与剩余课时页
│   │   └── attendance.vue     # 班级点名与出勤趋势看板
│   └── app.vue
├── server/
│   ├── api/
│   │   ├── students.get.ts               # 获取学员列表
│   │   ├── students/[id].get.ts          # 获取学员详情
│   │   ├── classes.get.ts                 # 获取班级列表
│   │   ├── package-types.get.ts           # 获取课包类型
│   │   ├── student-packages.post.ts       # 购买课包
│   │   ├── attendances.post.ts            # 单条考勤
│   │   ├── attendances/batch.post.ts      # 批量点名
│   │   ├── leaves.post.ts                 # 请假登记
│   │   ├── makeups.post.ts                # 补课登记
│   │   └── stats.get.ts                   # 统计数据
│   └── utils/
│       └── prisma.ts                      # Prisma 客户端实例
├── prisma/
│   ├── schema.prisma          # 数据模型定义
│   ├── seed.ts                # 示例数据种子脚本
│   └── config.ts              # Prisma 配置
├── components/
│   ├── AppHeader.vue          # 页面头部
│   ├── AppNavigation.vue      # 导航栏
│   ├── SummaryCard.vue        # 数据摘要卡
│   ├── LoadingState.vue       # 加载状态组件
│   ├── EmptyState.vue         # 空状态组件
│   └── ErrorState.vue         # 错误状态组件
├── prisma.config.ts           # Prisma 配置文件
├── nuxt.config.ts             # Nuxt 配置
├── package.json
└── tsconfig.json
```

## 数据模型

### 核心模型
- **User**：用户（管理员/老师/家长）
- **Student**：学员
- **Parent**：家长
- **Teacher**：老师
- **Class**：班级
- **PackageType**：课包类型（季度卡/半年卡/年卡/体验课）
- **StudentPackage**：学员课包（购买记录）
- **Attendance**：考勤记录
- **LeaveRecord**：请假记录
- **MakeupClass**：补课记录
- **Notification**：通知记录

### 枚举类型
- **UserRole**：ADMIN | TEACHER | PARENT
- **AttendanceStatus**：PRESENT | ABSENT | LEAVE | MAKEUP | PENDING
- **PackageStatus**：ACTIVE | EXPIRED | USED_UP | FROZEN
- **NotificationStatus**：SENT | READ | FAILED

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

```bash
# 生成 Prisma 客户端
npm run db:generate

# 运行数据库迁移
npm run db:migrate
```

### 3. 导入示例数据

```bash
npm run db:seed
```

这会自动创建：
- 管理员账号
- 2位老师（李老师、王老师）
- 3个班级（少儿芭蕾启蒙班、中国舞基础班、拉丁舞兴趣班）
- 4种课包类型（季度卡、半年卡、年卡、体验课）
- 9位学员（带家长信息、课包购买记录、历史考勤记录）
- 示例请假记录

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可查看应用。

## 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# 数据库相关
npm run db:generate      # 生成 Prisma 客户端
npm run db:migrate       # 运行数据库迁移
npm run db:seed          # 导入示例数据
npm run db:studio        # 打开 Prisma Studio 数据库可视化工具
```

## 页面功能说明

### 学员课包档案页 (`/`)
- **顶部摘要卡**：快速查看关键数据指标
- **搜索与筛选**：支持按学员姓名/家长姓名搜索，按班级筛选
- **学员卡片**：
  - 显示学员姓名、年龄、性别
  - 显示家长姓名和所属班级
  - 显示所有课包的剩余课时进度条
  - 快速操作按钮：请假、补课
- **学员详情模态框**：
  - 完整学员信息
  - 课包详细信息（购买日期、到期日期、已用/剩余课时）
  - 最近考勤记录
  - 购买新课包功能

### 班级点名页 (`/attendance`)
- **筛选区域**：选择班级、点名日期、时间范围
- **顶部摘要卡**：显示今日点名统计
- **点名操作区**：
  - 学员列表，每个学员显示：头像、姓名、剩余课时、家长姓名
  - 三个大按钮：出勤（绿色√）、缺勤（红色×）、请假（黄色时钟）
  - 一键全部出勤按钮
  - 确认提交点名按钮
- **侧边栏**：
  - 缺勤排行 TOP5
  - 通知状态统计
- **出勤趋势**：可视化柱状图展示每周出勤/缺勤数据

## 移动端适配

系统完全支持移动端：
- 底部导航栏：两个主要页面快捷切换
- 大按钮操作：点名按钮专为触屏设计
- 响应式布局：自动适配不同屏幕尺寸
- 触摸友好：足够的点击区域，避免误操作

## 状态处理

### Loading 状态
- 数据加载时显示旋转加载动画
- 自定义加载提示文字

### Empty 状态
- 未选择班级时显示引导
- 无数据时显示友好提示
- 可自定义图标和描述

### Error 状态
- API 请求失败时显示错误信息
- 可自定义错误标题和描述
- 提供重试操作区域

## 角色视图

### 移动端视图
- 底部导航栏
- 紧凑布局
- 大按钮操作

### 桌面端视图
- 左侧边栏导航
- 更宽的内容区域
- 多列布局展示更多数据
- 角色信息显示

## 开发说明

### API 接口
所有 API 接口位于 `server/api/` 目录下：
- `GET /api/students` - 获取学员列表，支持搜索和班级筛选
- `GET /api/students/:id` - 获取学员详情
- `GET /api/classes` - 获取班级列表
- `GET /api/package-types` - 获取课包类型列表
- `POST /api/student-packages` - 购买课包
- `POST /api/attendances` - 创建单条考勤记录
- `POST /api/attendances/batch` - 批量点名（支持自动扣课）
- `POST /api/leaves` - 登记请假
- `POST /api/makeups` - 登记补课
- `GET /api/stats` - 获取统计数据（支持时间范围筛选）

### Prisma 数据库操作
使用 `server/utils/prisma.ts` 中导出的 Prisma 客户端进行数据库操作。

### 组件开发
所有可复用组件位于 `components/` 目录下，遵循 Vue 3 Composition API 规范。

## 注意事项

1. **数据库路径**：SQLite 数据库文件位于 `prisma/dev.db`
2. **自动扣课**：批量点名时，如果学员状态为"出勤"，系统会自动从其有效课包中扣除1课时
3. **课包有效期**：购买课包时会根据课包类型自动计算到期日期
4. **示例数据**：每次运行 `npm run db:seed` 会先清空所有数据再重新生成

## 许可证

MIT License
