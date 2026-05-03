# 攀岩馆线路设置与岩点维护系统

一个基于 **SvelteKit + TypeScript + PGlite** 的前端全栈攀岩馆管理系统，帮助攀岩馆高效管理线路设置、岩点维护和会员反馈。

## 🎯 功能特性

### 页面1：岩墙线路地图与难度标签页

- **可视化墙面布局**：以网格形式直观展示岩墙布局，不同颜色表示不同线路
- **墙面分区**：支持 5 个墙面区域（A/B/C/D/E 区），包含主墙、仰角、屋檐、速度、新手区域
- **线路颜色**：黄色、橙色、红色、蓝色、绿色、紫色、粉色 7 种颜色标识
- **难度筛选**：支持 V0 到 V10+ 全难度等级筛选
- **开线人信息**：显示每条线路的开线人和开线日期
- **热度标记**：每条线路显示热度值，方便了解受欢迎程度
- **卡片/表格双视图**：支持卡片视图和表格视图切换

### 页面2：岩点维护计划与会员反馈看板

- **磨损等级**：轻微、中等、严重、紧急 4 级磨损状态标识
- **维护排期**：自动提醒需要维护的岩点，显示下次维护日期
- **反馈列表**：会员反馈三栏布局（待处理、已审阅、已解决）
- **关闭线路提示**：紧急维护状态的岩点会有醒目的警告提示
- **更换记录**：所有维护操作自动记录，可追踪历史记录
- **卡片/表格双视图**：支持卡片视图和表格视图切换

### 其他特性

- **嵌入式 PGlite 数据库**：使用浏览器端 PostgreSQL，无需外部数据库服务
- **示例数据**：首次启动自动生成丰富的示例数据
- **Loading/Empty/Error 状态**：完整的三种状态组件
- **运动场馆风格设计**：深色主题搭配攀岩风格配色
- **响应式布局**：适配桌面和移动设备

## 🛠️ 技术栈

- **框架**：SvelteKit 2.0
- **语言**：TypeScript
- **数据库**：@electric-sql/pglite (嵌入式 PostgreSQL)
- **样式**：TailwindCSS + 自定义 CSS
- **图标**：@iconify/svelte

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 即可查看应用。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📁 项目结构

```
src/
├── lib/
│   ├── components/          # 可复用组件
│   │   ├── Loading.svelte   # 加载状态组件
│   │   ├── EmptyState.svelte # 空状态组件
│   │   ├── ErrorState.svelte # 错误状态组件
│   │   ├── WallGrid.svelte  # 岩墙网格组件
│   │   ├── RouteCard.svelte # 线路卡片组件
│   │   └── FilterPanel.svelte # 筛选面板组件
│   ├── database/            # 数据库相关
│   │   ├── db.ts            # 数据库操作 API
│   │   ├── schema.ts        # 数据库表结构
│   │   └── sampleData.ts    # 示例数据生成器
│   └── types.ts             # TypeScript 类型定义
├── routes/
│   ├── +layout.svelte       # 根布局
│   ├── +page.svelte         # 首页（岩墙线路）
│   └── maintenance/
│       └── +page.svelte     # 维护页面
├── app.css                   # 全局样式
└── app.html                  # HTML 模板
```

## 🗄️ 数据库结构

### 主要数据表

- **routes**：线路信息表
  - id, name, difficulty, color, section, setter_name, set_date, popularity, status, hold_positions, notes

- **holds**：岩点信息表
  - id, grid_position, section, route_id, wear_level, last_maintenance_date, next_maintenance_date, notes

- **maintenance_records**：维护记录表
  - id, hold_id, route_id, action, performed_by, performed_date, notes

- **feedback**：会员反馈表
  - id, route_id, member_name, content, rating, wear_concern, status, created_at, resolved_by, resolved_at

## 🎨 设计风格

- **配色方案**：
  - 主色调：深蓝色渐变背景 (#1a1a2e, #16213e)
  - 强调色：暖黄色 (#ffb703, #fb8500)
  - 线路色：彩虹七色区分不同线路
  - 难度色：从绿色到深红色表示难度递增

- **视觉元素**：
  - 圆角卡片设计
  - 渐变背景
  - 悬停动画效果
  - 脉冲警告动画

## 📱 响应式设计

应用完全响应式，支持：
- 桌面端（≥1024px）：双栏布局
- 平板端（768px-1023px）：自适应布局
- 移动端（<768px）：单栏布局

## 🔧 开发命令

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run preview      # 预览生产版本
npm run check        # 类型检查
npm run check:watch  # 类型检查（监听模式）
npm run lint         # 代码检查
npm run format       # 代码格式化
```

## ⚡ 性能特点

1. **嵌入式数据库**：PGlite 运行在浏览器中，无需网络请求
2. **响应式更新**：Svelte 的编译时优化提供出色性能
3. **按需加载**：路由级代码分割
4. **本地存储**：数据保存在浏览器 IndexedDB 中

## 📝 注意事项

1. **数据持久化**：数据保存在浏览器 IndexedDB 中，清除浏览器数据会丢失数据
2. **单用户系统**：当前设计为单用户使用，不支持多账户
3. **示例数据**：首次访问会自动生成示例数据，可通过清除浏览器存储重置

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

MIT License - 详见 LICENSE 文件

---

**🧗 享受攀岩，享受编码！**
