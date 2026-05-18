# CollabOffice - 协作办公平台

面向中型企业的一站式协作办公解决方案，包含任务管理、文档协作、即时通讯、日程会议等核心功能。

## 技术栈

### 前端
- React 18 + TypeScript
- Vite 5
- Ant Design 5
- Zustand (状态管理)
- React Router 6

### 后端
- Node.js 20+
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- JWT 认证

## 快速开始

### 环境要求
- Node.js >= 20.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动数据库（Docker）

```bash
docker-compose up -d
```

### 3. 配置环境变量

```bash
# 后端
cp packages/backend/.env.example packages/backend/.env

# 根据需要修改数据库连接字符串
```

### 4. 数据库迁移

```bash
cd packages/backend
pnpm db:migrate
```

### 5. 启动开发服务器

**根目录启动（前后端同时启动）**:
```bash
pnpm dev
```

**单独启动**:
```bash
# 只启动后端
pnpm dev:backend

# 只启动前端
pnpm dev:frontend
```

### 6. 访问应用

- 前端：http://localhost:5173
- 后端 API: http://localhost:3001
- API 健康检查：http://localhost:3001/health

## 项目结构

```
collaboffice/
├── packages/
│   ├── backend/          # 后端服务
│   │   ├── src/
│   │   │   ├── modules/  # 业务模块
│   │   │   ├── common/   # 公共模块
│   │   │   ├── middleware/
│   │   │   └── config/
│   │   └── prisma/       # 数据库 Schema
│   └── frontend/         # 前端应用
│       ├── src/
│       │   ├── modules/  # 业务模块
│       │   ├── shared/   # 共享组件
│       │   ├── services/ # API 服务
│       │   └── store/    # 状态管理
├── docs/                 # 项目文档
├── docker-compose.yml
└── package.json
```

## 开发进度

### 第一阶段：用户与权限模块 ✅

- ✅ 项目结构初始化
- ✅ 数据库 Schema 设计
- ✅ 用户认证（注册、登录、JWT）
- ✅ 角色权限管理
- ✅ 部门组织架构
- ✅ 前端登录/注册页面
- ✅ 基础布局框架

### 第二阶段：任务管理模块（待开发）

### 第三阶段：文档协作模块（待开发）

### 第四阶段：即时通讯模块（待开发）

### 第五阶段：日程会议模块（待开发）

## 多 Agent 协作模式

本项目采用按业务模块分工的多 Agent 协作模式：

| Agent | 职责范围 |
|-------|---------|
| Backend Agent | 后端服务、API 设计、数据库操作 |
| Frontend Agent | 前端界面、UI 组件、交互逻辑 |
| Database Agent | 数据库设计、Schema 定义、数据迁移 |

## 贡献指南

1. 创建功能分支：`git checkout -b 260218-feat-xxx`
2. 提交更改：`git commit -m 'feat: 添加 xxx 功能'`
3. 推送到远程：`git push`

## 许可证

MIT
