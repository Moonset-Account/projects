# 思念之桥 - 宠物代祭扫预约平台

一个专为宠物主人设计的远程代祭扫预约平台，让思念跨越距离。

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **图标**: Lucide React
- **日期处理**: date-fns

## 业务场景

客户无法亲临宠物骨灰安托所时，可通过本平台：
1. **远程预约代祭扫服务** - 选择套餐、日期、时段，填写寄语
2. **查看交付内容** - 现场照片、视频瀑布流展示
3. **评价服务** - 对祭扫服务进行星级评价

## 项目结构

```
pet-memorial-booking-portal/
├── prisma/
│   ├── schema.prisma    # 数据库模型
│   └── seed.ts          # 种子数据
├── src/
│   ├── app/
│   │   ├── globals.css  # 全局样式
│   │   ├── layout.tsx   # 根布局
│   │   ├── page.tsx     # 首页（预约页面）
│   │   └── delivery/
│   │       └── page.tsx # 交付记录页面
│   ├── components/
│   │   ├── booking/     # 预约相关组件
│   │   │   ├── PackageCard.tsx
│   │   │   ├── DatePicker.tsx
│   │   │   ├── MemorialReminder.tsx
│   │   │   ├── OrderSummary.tsx
│   │   │   └── SuccessModal.tsx
│   │   ├── delivery/    # 交付相关组件
│   │   │   ├── MediaGrid.tsx
│   │   │   ├── DeliveryStatus.tsx
│   │   │   ├── ReviewForm.tsx
│   │   │   └── OrderHistory.tsx
│   │   └── ui/          # 通用UI组件
│   │       ├── Loading.tsx
│   │       ├── EmptyState.tsx
│   │       └── ErrorState.tsx
│   └── lib/
│       ├── types.ts     # TypeScript类型定义
│       └── mockData.ts  # 模拟数据
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── .env.example
```

## 功能特性

### 页面1：祭扫套餐勾选与排期页 (`/`)

1. **套餐卡片** - 展示三个不同级别的祭扫套餐
   - 基础祭扫（¥199）
   - 标准祭扫（¥399，推荐）
   - 尊享祭扫（¥699）

2. **日期选择** - 美观的日历组件
   - 月份切换
   - 日期高亮（今日、已选、不可选）
   - 禁用过去日期

3. **时段选择** - 可预约的时段
   - 显示可预约/已满状态
   - 已选时段高亮

4. **纪念日提醒** - 重要日子不会被遗忘
   - 生日、忌日等纪念日展示
   - 距离天数提示
   - 快速选择日期功能

5. **订单确认** - 侧边栏订单摘要
   - 套餐信息
   - 日期时段
   - 宠物信息
   - 寄语编辑
   - 价格汇总

6. **成功弹窗** - 预约成功后的友好提示
   - 订单号生成
   - 服务时间确认
   - 下一步引导

### 页面2：现场照片视频交付与评价系统 (`/delivery`)

1. **订单历史列表** - 左侧历史订单
   - 宠物头像、套餐名称
   - 订单状态标签
   - 日期、时段、价格
   - 已评价标记

2. **订单详情** - 右侧详情展示
   - 订单基本信息
   - 用户寄语回顾

3. **交付状态** - 进度条展示
   - 待交付 → 上传中 → 已交付
   - 交付时间显示

4. **媒体瀑布流** - 现场照片视频
   - 响应式网格布局
   - 错位瀑布流效果
   - 图片懒加载动画
   - 点击放大查看
   - 视频标识

5. **评价表单** - 服务评价
   - 5星评分系统
   - 文字评价（可选）
   - 评价展示模式

## 设计亮点

### 情感化视觉设计

- **温暖色调** - 使用温暖的米棕色调（memorial色系）
- **圆角卡片** - 柔和的圆角设计，降低尖锐感
- **渐变背景** - 从浅到深的渐变，营造层次感
- **适当留白** - 充足的空间，减少视觉压力

### 媒体加载体验

- **骨架屏加载** - 页面加载时显示骨架屏
- **渐进式显示** - 图片按顺序淡入
- **懒加载** - Next.js Image组件优化
- **加载动画** - 旋转 + 脉冲组合动画

### 移动端交互

- **响应式布局** - 完美适配手机、平板、桌面
- **抽屉式侧边栏** - 移动端订单列表可切换
- **底部导航** - 移动端优先的导航体验
- **大点击区域** - 触摸友好的按钮尺寸

### 状态处理

- **Loading状态** - 骨架屏、旋转加载器、按钮加载
- **Empty状态** - 空订单、空媒体的友好提示
- **Error状态** - 重试按钮、友好文案

## 快速开始

### 前置要求

- Node.js 18+
- PostgreSQL 数据库

### 安装

1. 安装依赖：

```bash
npm install
```

2. 配置环境变量：

```bash
cp .env.example .env
# 编辑 .env 文件，修改 DATABASE_URL 为你的数据库连接
```

3. 初始化数据库：

```bash
# 生成Prisma客户端
npm run prisma:generate

# 推送数据库结构
npm run prisma:push

# 填充种子数据
npm run prisma:seed
```

4. 启动开发服务器：

```bash
npm run dev
```

访问 http://localhost:3000 即可查看应用。

### 无需数据库运行

项目包含完整的模拟数据，无需配置数据库也可预览。直接运行：

```bash
npm install
npm run dev
```

## 数据库模型

主要数据模型：

- **User** - 用户信息
- **Pet** - 宠物信息
- **Package** - 服务套餐
- **Order** - 订单
- **Delivery** - 交付记录
- **MediaItem** - 媒体项目（照片/视频）
- **Review** - 评价
- **Memorial** - 纪念日

## 脚本命令

```bash
npm run dev          # 开发模式
npm run build        # 构建生产版本
npm run start        # 启动生产服务器
npm run lint         # 代码检查
npm run prisma:generate  # 生成Prisma客户端
npm run prisma:push      # 推送数据库结构
npm run prisma:studio    # 打开Prisma Studio
npm run prisma:seed      # 填充种子数据
```

## 示例数据

项目包含以下示例数据：

- **宠物**：豆豆（金毛寻回犬，2015-2023）
- **订单**：
  - 已完成订单（带交付照片和评价）
  - 已确认待执行订单
- **纪念日**：豆豆的生日、忌日
- **媒体**：4张现场祭扫照片

## 自定义

### 修改主题色

编辑 `tailwind.config.ts` 中的 `memorial` 色系：

```typescript
memorial: {
  50: '#faf7f5',
  100: '#f5efe8',
  // ...
}
```

### 添加新套餐

编辑 `src/lib/mockData.ts` 中的 `mockPackages` 数组，或配置数据库后修改 `prisma/seed.ts`。

## 生产部署

1. 构建应用：

```bash
npm run build
```

2. 启动服务器：

```bash
npm run start
```

或部署到 Vercel 等支持 Next.js 的平台。

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎提交 Issue。
