# 软件激活码授权管理系统

一个面向个人开发者的软件激活码授权管理系统，基于 Next.js + TypeScript + Prisma + MySQL 技术栈构建。

## 功能特性

### 页面1: 激活码批量生成与套餐配置
- **批量生成**: 支持一次生成多达 500 个激活码，自动生成唯一序列号
- **套餐配置**: 支持免费版、基础版、专业版、企业版等多种套餐类型
- **到期策略**: 三种到期策略可选（激活时开始、首次使用开始、生成时立即开始）
- **搜索筛选**: 支持按激活码、状态、套餐类型进行多维度筛选
- **批量操作**: 支持批量吊销、批量导出等操作
- **导出功能**: 一键导出 CSV 格式的激活码列表
- **详情抽屉**: 点击查看激活码完整信息，包括时间线、备注、吊销原因

### 页面2: 客户端在线心跳监测与强制下线
- **设备列表**: 展示所有绑定设备的详细信息
- **在线状态**: 实时显示设备在线/离线/异常状态
- **心跳监测**: 显示最后心跳时间和相对时间
- **异常提醒**: 异常设备自动高亮显示，点击可快速查看
- **强制下线**: 支持单台或批量强制下线设备
- **关联激活码**: 显示设备关联的激活码信息
- **操作日志**: 完整记录所有管理员操作，包括操作人、IP地址、时间等

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **ORM**: Prisma
- **数据库**: MySQL
- **UI 组件**: 自定义组件 + Tailwind CSS
- **图标**: Lucide React
- **日期处理**: Day.js
- **唯一 ID**: UUID
- **Excel 导出**: XLSX (SheetJS)

## 项目结构

```
license-key-auth-server/
├── prisma/
│   └── schema.prisma       # Prisma 数据模型
├── src/
│   ├── app/
│   │   ├── devices/
│   │   │   └── page.tsx    # 设备监测页面
│   │   ├── layout.tsx      # 根布局
│   │   ├── globals.css     # 全局样式
│   │   └── page.tsx        # 激活码管理页面
│   ├── components/
│   │   ├── layout/
│   │   │   └── Layout.tsx  # 主布局组件
│   │   └── ui/
│   │       ├── Badge.tsx   # 徽章组件
│   │       ├── Button.tsx  # 按钮组件
│   │       ├── DataTable.tsx # 数据表格组件
│   │       ├── Drawer.tsx  # 抽屉组件
│   │       ├── Empty.tsx   # 空状态组件
│   │       ├── Error.tsx   # 错误状态组件
│   │       ├── Input.tsx   # 输入框组件
│   │       ├── Loading.tsx # 加载状态组件
│   │       └── StatCard.tsx # 统计卡片组件
│   └── lib/
│       ├── mockData.ts     # 示例数据
│       ├── prisma.ts       # Prisma 客户端
│       └── utils.ts        # 工具函数
├── .env.example            # 环境变量示例
├── package.json
├── tsconfig.json
└── README.md
```

## 数据模型

### 核心实体

- **Plan (套餐)**: 定义不同套餐的属性（设备数、有效期、价格、到期策略等）
- **License (激活码)**: 单个激活码实例，包含状态、绑定设备数、到期时间等
- **Device (设备)**: 绑定了激活码的设备信息，包含在线状态、IP地址、心跳记录
- **Heartbeat (心跳)**: 设备心跳记录，用于监测设备在线状态
- **OperationLog (操作日志)**: 记录所有管理员操作，用于审计追踪
- **User (用户)**: 系统用户，支持角色权限管理

### 枚举类型

- **PlanType**: FREE, BASIC, PRO, ENTERPRISE
- **LicenseStatus**: ACTIVE, EXPIRED, REVOKED, UNUSED
- **DeviceStatus**: ONLINE, OFFLINE, ABNORMAL
- **ExpiryStrategy**: FROM_FIRST_USE, FROM_GENERATION, FROM_ACTIVATION

## 快速开始

### 环境要求

- Node.js 18+
- MySQL 8.0+
- npm 或 yarn

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **配置数据库**

复制 `.env.example` 为 `.env`，并修改数据库连接字符串：

```env
DATABASE_URL="mysql://用户名:密码@localhost:3306/license_auth"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

3. **创建数据库**

在 MySQL 中创建数据库：
```sql
CREATE DATABASE license_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. **初始化数据库**
```bash
# 生成 Prisma Client
npx prisma generate

# 运行迁移
npx prisma migrate dev --name init
```

5. **启动开发服务器**
```bash
npm run dev
```

访问 http://localhost:3000 查看应用

### 可选: 查看数据库

```bash
npx prisma studio
```

## 功能说明

### 激活码管理

1. **批量生成**
   - 点击「批量生成」按钮
   - 选择套餐类型
   - 输入生成数量（1-500）
   - 选择到期策略
   - 可选添加备注
   - 点击生成

2. **搜索筛选**
   - 在搜索框输入激活码、备注或批次号
   - 使用状态筛选器选择状态
   - 使用套餐筛选器选择套餐类型

3. **导出数据**
   - 点击「导出」按钮
   - 系统会自动下载当前筛选结果的 CSV 文件

4. **查看详情**
   - 点击表格中的任意行
   - 在右侧抽屉中查看完整信息
   - 包括时间线、备注、吊销原因等

### 设备监测

1. **查看设备列表**
   - 切换到「设备监测」页面
   - 查看所有绑定设备的状态

2. **搜索筛选**
   - 搜索设备名称、ID、IP地址
   - 按在线状态筛选

3. **强制下线**
   - 点击设备行的「强制下线」按钮
   - 或勾选多个设备后点击「批量下线」
   - 确认后设备将被强制离线

4. **查看异常设备**
   - 异常设备会在页面顶部显示警告条
   - 点击「查看异常」按钮快速筛选
   - 在详情中查看异常原因

5. **查看操作日志**
   - 点击「操作日志」按钮
   - 在右侧抽屉中查看所有管理员操作记录

## 状态组件

系统包含三种状态组件，用于不同场景：

- **Loading**: 加载中状态，支持不同尺寸和全屏模式
- **Empty**: 空数据状态，支持不同图标和描述文案
- **Error**: 错误状态，支持自定义错误信息和重试按钮

## 示例数据

项目包含完整的示例数据 (`src/lib/mockData.ts`)，包括：

- 4 个套餐（免费版、基础版、专业版、企业版）
- 8 个激活码（覆盖所有状态：活跃、未使用、已过期、已吊销）
- 10 台设备（包含在线、离线、异常状态）
- 7 条操作日志

开发环境下，页面会自动加载这些示例数据进行演示。

## API 集成指南

将系统连接真实后端时，需要实现以下 API：

### 激活码相关

```typescript
// 获取激活码列表
GET /api/licenses?page=1&pageSize=10&status=ACTIVE&planId=xxx

// 批量生成激活码
POST /api/licenses/generate
Body: { count: 100, planId: 'xxx', expiryStrategy: 'FROM_ACTIVATION', note: '' }

// 吊销激活码
POST /api/licenses/:id/revoke
Body: { reason: '用户申请退款' }

// 批量吊销
POST /api/licenses/batch-revoke
Body: { ids: ['id1', 'id2'], reason: '批量操作' }

// 导出激活码
GET /api/licenses/export?status=ACTIVE
```

### 设备相关

```typescript
// 获取设备列表
GET /api/devices?page=1&pageSize=10&status=ONLINE

// 强制下线
POST /api/devices/:id/force-offline
Body: { reason: '管理员操作' }

// 批量下线
POST /api/devices/batch-offline
Body: { ids: ['id1', 'id2'] }

// 获取操作日志
GET /api/logs?page=1&pageSize=20
```

## 部署建议

### 生产环境

1. **环境变量**
   - 使用强密码的数据库连接
   - 生成安全的 NEXTAUTH_SECRET
   - 配置正确的 NEXTAUTH_URL

2. **数据库**
   - 使用连接池
   - 配置索引优化查询
   - 定期备份数据

3. **应用服务**
   - 使用 PM2 或 Docker 容器化
   - 配置反向代理（Nginx）
   - 启用 HTTPS

### 安全建议

1. **认证授权**
   - 实现用户登录认证
   - 基于角色的访问控制（RBAC）
   - API 接口增加权限校验

2. **数据安全**
   - 激活码加密存储
   - 敏感操作增加二次确认
   - 操作日志完整记录

3. **接口安全**
   - 防止 SQL 注入（Prisma 已处理）
   - 防止 XSS 攻击
   - API 速率限制

## 后续扩展

- [ ] 用户登录与权限管理
- [ ] 激活码验证 API 端点
- [ ] 邮件通知（激活码到期、异常提醒）
- [ ] 数据统计与图表
- [ ] 套餐管理页面
- [ ] 更多导出格式（Excel、PDF）
- [ ] 批量导入激活码
- [ ] 多语言支持

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue。
