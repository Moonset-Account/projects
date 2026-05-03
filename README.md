# 🍽️ 小餐馆菜单过敏原标注与备货计划系统

一个基于 Nuxt 3 + TypeScript + Prisma + SQLite 的前端全栈应用，专为小餐馆设计的菜品配方管理、过敏原标注和每日备货计划系统。

## ✨ 功能特性

### 📋 页面1: 菜品配方与过敏原维护页
- **经营数据摘要**：实时显示菜品数、原料数、过敏原类型、今日预估销量等关键指标
- **标签筛选**：支持按过敏原标签和菜品分类快速筛选
- **菜品管理**：
  - 完整的 CRUD 操作
  - 原料清单表格编辑（支持添加/删除/修改数量）
  - 实时成本估算（自动计算总成本和毛利率）
  - 过敏原标签联动（根据原料自动汇总）
  - 替换方案配置
  - 菜单预览
- **状态组件**：Loading 加载状态、Empty 空状态、Error 错误状态

### 📦 页面2: 每日预估销量与采购清单页
- **日期选择**：支持选择任意日期进行备货计划
- **经营数据摘要**：预估总销量、采购总金额、缺货风险数、库存不足数
- **销量预估表格**：
  - 支持快速编辑（+1/-1 按钮、数字输入）
  - 批量操作（减半/重置/增加50%）
  - 批量保存
- **采购清单表格**：
  - 库存状态颜色标记（红色=缺货、橙色=库存不足、绿色=正常）
  - 自动计算需要量、缺口、建议采购量
  - 实时成本计算
  - 缺货风险高亮
- **打印预览**：标准打印格式，包含销量预估和采购清单

### 🔗 核心技术特性
- **配方联动**：修改原料数量自动更新成本和过敏原标签
- **标签筛选**：多维度筛选（过敏原、分类）
- **表格编辑**：实时编辑、批量操作
- **数据联动**：销量预估变化自动影响采购清单
- **厨房友好**：简洁高效的操作界面，适合快节奏的厨房环境

## 🛠️ 技术栈

- **前端框架**: Nuxt 3 (Vue 3)
- **编程语言**: TypeScript
- **ORM**: Prisma 6
- **数据库**: SQLite
- **样式**: Tailwind CSS (内联样式)
- **状态管理**: Vue 3 Composition API (Composables)

## 📁 项目结构

```
bistro-allergen-stock-planner/
├── app/                          # 应用源码目录
│   ├── pages/                    # 页面路由
│   │   ├── index.vue            # 菜品配方与过敏原维护页
│   │   └── stock.vue            # 每日预估销量与采购清单页
│   └── app.vue                   # 主应用布局
├── components/                   # 通用组件
│   ├── LoadingSpinner.vue       # 加载状态组件
│   ├── EmptyState.vue           # 空状态组件
│   ├── ErrorState.vue           # 错误状态组件
│   ├── ToastContainer.vue       # Toast 通知容器
│   ├── DataTable.vue            # 数据表格组件
│   ├── TagFilter.vue            # 标签筛选组件
│   └── AllergenBadge.vue        # 过敏原标签组件
├── composables/                  # 组合式函数
│   ├── useApi.ts                # API 请求封装
│   ├── useToast.ts              # Toast 通知状态管理
│   └── useFormat.ts             # 格式化工具
├── prisma/                       # Prisma 配置
│   ├── schema.prisma            # 数据模型定义
│   ├── seed.ts                  # 示例数据种子
│   ├── dev.db                   # SQLite 数据库文件
│   └── migrations/              # 数据库迁移
├── server/                       # 服务端 API
│   ├── api/                     # API 路由
│   │   ├── allergens.*.ts       # 过敏原 CRUD
│   │   ├── ingredients.*.ts     # 原料 CRUD
│   │   ├── dishes.*.ts          # 菜品 CRUD
│   │   ├── forecasts.*.ts       # 销量预测
│   │   ├── purchases.*.ts       # 采购清单
│   │   └── summary.get.ts       # 经营数据摘要
│   └── utils/
│       └── prisma.ts            # Prisma 客户端
├── .env                          # 环境变量
├── nuxt.config.ts               # Nuxt 配置
├── package.json                  # 项目依赖
├── prisma.config.ts             # Prisma 配置
└── README.md                     # 项目文档
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

项目已包含 `.env` 文件，配置如下：

```env
DATABASE_URL="file:./prisma/dev.db"
```

### 3. 数据库设置

#### 初始化数据库（首次运行）

```bash
# 执行数据库迁移
npx prisma migrate dev

# 或使用快捷命令
npm run db:migrate
```

#### 填充示例数据

```bash
npm run db:seed
```

#### 查看数据库

```bash
npm run db:studio
```

这将打开 Prisma Studio，可以在浏览器中查看和编辑数据库数据。

### 4. 运行开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

## 📦 构建与部署

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 🗄️ 数据模型

### 核心模型

1. **Allergen (过敏原)** - 存储过敏原信息（如乳制品、坚果、麸质等）
2. **Ingredient (原料)** - 存储原料信息，包括价格、库存、过敏原关联
3. **IngredientAllergen (原料-过敏原关联)** - 多对多关系表
4. **AlternativeIngredient (替换原料)** - 存储原料的替换方案
5. **Dish (菜品)** - 存储菜品基本信息
6. **DishIngredient (菜品-原料关联)** - 多对多关系表，包含用量信息
7. **DailyForecast (每日预测)** - 存储每日销量预测
8. **PurchaseItem (采购项)** - 存储采购清单

## 🔌 API 接口

### 过敏原管理
- `GET /api/allergens` - 获取所有过敏原
- `POST /api/allergens` - 创建过敏原
- `PUT /api/allergens/:id` - 更新过敏原
- `DELETE /api/allergens/:id` - 删除过敏原

### 原料管理
- `GET /api/ingredients` - 获取所有原料
- `POST /api/ingredients` - 创建原料
- `PUT /api/ingredients/:id` - 更新原料
- `DELETE /api/ingredients/:id` - 删除原料

### 菜品管理
- `GET /api/dishes` - 获取所有菜品（包含原料和过敏原）
- `GET /api/dishes/:id` - 获取单个菜品详情
- `POST /api/dishes` - 创建菜品
- `PUT /api/dishes/:id` - 更新菜品
- `DELETE /api/dishes/:id` - 删除菜品

### 销量预测
- `GET /api/forecasts` - 获取销量预测
- `POST /api/forecasts` - 创建预测
- `POST /api/forecasts/batch` - 批量更新预测
- `DELETE /api/forecasts/:id` - 删除预测

### 采购清单
- `GET /api/purchases` - 获取采购清单
- `POST /api/purchases/calculate` - 计算采购清单
- `PUT /api/purchases/:id` - 更新采购项
- `POST /api/purchases/confirm` - 确认采购

### 经营数据
- `GET /api/summary` - 获取经营数据摘要

## 🎯 示例数据

项目包含完整的示例数据，运行 `npm run db:seed` 后将创建：

### 过敏原 (8种)
- 乳制品 (🥛)
- 鸡蛋 (🥚)
- 坚果 (🥜)
- 鱼类 (🐟)
- 甲壳类 (🦐)
- 小麦/麸质 (🌾)
- 大豆 (🫘)
- 芹菜 (🥬)

### 原料 (28种)
- 肉类：鸡胸肉、牛肉末、培根
- 海鲜：虾仁、三文鱼
- 乳制品：牛奶、奶油、芝士、黄油
- 主食：意大利面、面包、面粉
- 蔬菜：番茄、洋葱、大蒜、生菜、黄瓜、胡萝卜
- 调味料：鸡蛋、橄榄油、盐、黑胡椒、罗勒、香草
- 其他：巧克力、糖粉、酵母

### 菜品 (8道)
1. 经典意大利面 - 番茄肉酱意面
2. 凯撒沙拉 - 经典罗马风味
3. 香煎三文鱼 - 配柠檬黄油
4. 牛肉汉堡 - 美式经典
5. 奶油蘑菇汤 - 法式浓汤
6. 虾仁炒饭 - 泰式风味
7. 烤芝士三明治 - 经典简餐
8. 巧克力熔岩蛋糕 - 法式甜点

## 🎨 设计理念

### 厨房友好界面
- 大字体、高对比度，适合厨房环境
- 一键操作按钮，减少操作步骤
- 实时数据更新，确保信息准确

### 数据可视化
- 颜色编码：红色=缺货、橙色=库存不足、绿色=正常
- 过敏原标签清晰可见，避免食品安全问题
- 成本估算实时显示，帮助控制成本

### 操作效率
- 批量操作支持，减少重复工作
- 表格直接编辑，无需打开弹窗
- 快速调整按钮（减半/重置/增加50%）

## 🧪 开发指南

### 添加新的 API 路由

在 `server/api/` 目录下创建新的文件，遵循 Nuxt 3 的 API 路由约定。

### 添加新的组件

在 `components/` 目录下创建新的 `.vue` 文件，Nuxt 会自动注册。

### 修改数据模型

1. 编辑 `prisma/schema.prisma`
2. 运行 `npx prisma migrate dev` 创建迁移
3. 运行 `npx prisma generate` 更新客户端

## 📝 注意事项

1. **数据库文件**：SQLite 数据库文件位于 `prisma/dev.db`，请确保有读写权限
2. **环境变量**：确保 `.env` 文件中的 `DATABASE_URL` 指向正确的数据库路径
3. **Prisma 版本**：项目使用 Prisma 6.x，确保依赖版本匹配
4. **TypeScript**：所有代码使用 TypeScript，确保类型安全

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 详情请参阅 [LICENSE](LICENSE) 文件。

## 🆘 常见问题

### Q: 运行 `npm run dev` 时报错找不到数据库
A: 请先运行 `npm run db:migrate` 初始化数据库，然后运行 `npm run db:seed` 填充示例数据。

### Q: 如何查看数据库中的数据？
A: 运行 `npm run db:studio` 打开 Prisma Studio，可以在浏览器中查看和编辑数据。

### Q: 如何修改示例数据？
A: 编辑 `prisma/seed.ts` 文件，然后重新运行 `npm run db:seed`。

### Q: 项目使用什么样式框架？
A: 使用 Tailwind CSS 的类名体系，但直接内联在组件中，无需额外配置。

## 📧 联系方式

如有问题或建议，请通过以下方式联系：
- 创建 GitHub Issue
- 发送邮件至项目维护者

---

🍽️ 祝您使用愉快！
