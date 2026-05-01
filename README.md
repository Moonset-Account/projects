# 奢侈品鉴定证书系统

二手奢侈品鉴定证书生成与防伪查询系统，基于 Next.js + TypeScript + Prisma + MySQL 技术栈构建。

## 功能特性

### 页面1：鉴定点拍照录入与意见汇总页
- ✅ **多步骤表单**：4步式创建流程（基本信息 → 鉴定点录入 → 鉴定意见 → 预览确认）
- ✅ **多图标注**：支持为每张鉴定照片添加多个批注，可自定义颜色和文字
- ✅ **鉴定点卡片**：每个鉴定点独立卡片，包含名称、说明、结果、照片
- ✅ **证书模板切换**：支持多种证书模板选择
- ✅ **水印预览**：实时预览证书水印效果
- ✅ **二维码预览**：自动生成防伪二维码

### 页面2：公开证书编号查询页
- ✅ **编号检索**：输入证书编号查询证书真伪
- ✅ **证书详情**：展示完整的证书信息和鉴定结果
- ✅ **状态验证**：清晰的状态标识（正品/仿品/待审核/已撤销）
- ✅ **历史版本记录**：可展开查看证书的所有版本历史
- ✅ **SEO 优化**：使用 NextSeo 进行页面 SEO 优化

### 其他功能
- ✅ **Loading/Empty/Error 状态**：完整的 UI 状态组件
- ✅ **示例数据**：内置 3 个示例证书数据
- ✅ **权限控制**：用户角色管理（管理员/鉴定师/查看者）
- ✅ **防伪机制**：唯一证书编号 + 二维码 + 水印

## 技术栈

- **前端框架**：Next.js 14 (App Router)
- **编程语言**：TypeScript
- **样式方案**：Tailwind CSS
- **ORM**：Prisma
- **数据库**：MySQL
- **其他库**：
  - `qrcode` - 二维码生成
  - `uuid` - 唯一ID生成
  - `next-seo` - SEO优化
  - `bcryptjs` - 密码加密

## 项目结构

```
luxury-auth-certificate-portal/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 示例数据种子
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── certificates/          # 证书 CRUD API
│   │   │   ├── templates/             # 模板管理 API
│   │   │   └── verify/[certificateNumber]/  # 公开查询 API
│   │   ├── admin/certificates/
│   │   │   ├── page.tsx       # 证书列表页
│   │   │   └── new/page.tsx   # 新建证书页（多步骤表单）
│   │   ├── verify/
│   │   │   ├── page.tsx               # 查询入口页
│   │   │   └── [certificateNumber]/page.tsx  # 证书详情页
│   │   ├── layout.tsx         # 全局布局
│   │   ├── page.tsx           # 首页
│   │   └── globals.css        # 全局样式
│   ├── components/ui/
│   │   ├── Loading.tsx        # 加载状态组件
│   │   ├── Empty.tsx          # 空状态组件
│   │   └── ErrorState.tsx     # 错误状态组件
│   ├── lib/
│   │   ├── prisma.ts          # Prisma 客户端
│   │   └── utils.ts           # 工具函数
│   └── types/
│       └── index.ts           # TypeScript 类型定义
├── .env.example               # 环境变量示例
├── tailwind.config.ts         # Tailwind 配置
├── tsconfig.json              # TypeScript 配置
├── next.config.ts             # Next.js 配置
└── package.json               # 项目依赖
```

## 快速开始

### 前置要求

- Node.js >= 18.0.0
- MySQL >= 8.0
- npm 或 yarn

### 安装步骤

1. **克隆项目**
```bash
cd luxury-auth-certificate-portal
```

2. **安装依赖**
```bash
npm install
```

3. **配置数据库**

复制 `.env.example` 为 `.env` 并修改数据库连接：
```bash
cp .env.example .env
```

编辑 `.env` 文件：
```env
DATABASE_URL="mysql://用户名:密码@localhost:3306/数据库名"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. **初始化数据库**

创建数据库：
```sql
CREATE DATABASE luxury_auth_certificate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

运行迁移：
```bash
npx prisma migrate dev --name init
```

生成 Prisma 客户端：
```bash
npx prisma generate
```

5. **填充示例数据**
```bash
npx prisma db seed
```

6. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:3000

### 可用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run prisma:generate` | 生成 Prisma 客户端 |
| `npm run prisma:migrate` | 运行数据库迁移 |
| `npm run prisma:studio` | 打开 Prisma Studio |
| `npm run seed` | 填充示例数据 |

## API 文档

### 证书管理

#### 获取证书列表
```
GET /api/certificates?page=1&limit=10&status=AUTHENTIC&search=Louis
```

#### 创建证书
```
POST /api/certificates
Content-Type: application/json

{
  "itemBrand": "Louis Vuitton",
  "itemModel": "Speedy 25",
  "itemCategory": "包包",
  "templateId": "template-id",
  "inspectionPoints": [...]
}
```

#### 获取证书详情
```
GET /api/certificates/:id
```

#### 更新证书
```
PUT /api/certificates/:id
```

#### 删除证书
```
DELETE /api/certificates/:id
```

### 公开查询

#### 验证证书
```
GET /api/verify/:certificateNumber
```

### 模板管理

#### 获取模板列表
```
GET /api/templates
```

#### 创建模板
```
POST /api/templates
```

## 数据库模型

### 核心表结构

| 表名 | 说明 |
|------|------|
| `users` | 用户表（鉴定师、管理员） |
| `certificates` | 证书主表 |
| `certificate_templates` | 证书模板表 |
| `inspection_points` | 鉴定点表 |
| `inspection_images` | 鉴定照片表 |
| `image_annotations` | 图片批注表 |
| `certificate_versions` | 证书版本历史表 |
| `audit_logs` | 审计日志表 |

### 核心枚举

- `CertificateStatus`: PENDING (待审核) / AUTHENTIC (正品) / FAKE (仿品) / REVOKED (已撤销)
- `UserRole`: ADMIN (管理员) / APPRAISER (鉴定师) / VIEWER (查看者)

## 使用指南

### 创建证书流程

1. **基本信息**：选择品牌、填写型号、序列号、类别等
2. **鉴定点录入**：
   - 点击"添加鉴定点"
   - 填写鉴定点名称、说明、结果
   - 选择鉴定结论（通过/不通过/待定）
   - 添加照片并进行批注
3. **鉴定意见**：选择整体鉴定结论，填写详细意见
4. **预览确认**：预览证书效果，确认无误后提交

### 查询证书流程

1. 访问 `/verify` 页面
2. 输入证书编号（如：`LAC-12345678-ABC123`）
3. 点击"查询证书"
4. 查看证书详情、鉴定点、版本历史

## 状态说明

| 状态 | 说明 | 颜色 |
|------|------|------|
| 待审核 | 证书正在审核中 | 黄色 |
| 正品 | 鉴定结果为正品 | 绿色 |
| 仿品 | 鉴定结果为仿品 | 红色 |
| 已撤销 | 证书已被撤销 | 灰色 |

## 注意事项

1. **数据库连接**：确保 MySQL 服务已启动，数据库已创建
2. **环境变量**：生产环境请修改 `NEXTAUTH_SECRET` 为强密码
3. **示例数据**：`npm run seed` 会创建 3 个示例证书，包含鉴定点、照片、批注
4. **图片存储**：当前使用 picsum.photos 作为示例图片，生产环境建议使用对象存储服务

## License

MIT
