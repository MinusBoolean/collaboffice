# 开发指南

## 本地开发环境搭建

### 1. 安装 PostgreSQL

**macOS (Homebrew)**:
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu/Debian**:
```bash
sudo apt update
sudo apt install postgresql-15 postgresql-contrib
sudo systemctl start postgresql
```

### 2. 创建数据库

```bash
sudo -u postgres psql
CREATE DATABASE collaboffice;
\q
```

### 3. 设置环境变量

```bash
cd packages/backend
cp .env.example .env
```

编辑 `.env` 文件，设置正确的数据库连接：
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/collaboffice
```

### 4. 安装依赖

根目录执行：
```bash
pnpm install
```

### 5. 数据库迁移

```bash
cd packages/backend
pnpm db:migrate
```

### 6. 启动开发服务器

**方式一：同时启动前后端**
```bash
cd /workspace
pnpm dev
```

**方式二：分别启动**

后端（新终端 1）:
```bash
cd packages/backend
pnpm dev
```

前端（新终端 2）:
```bash
cd packages/frontend
pnpm dev
```

### 7. 访问应用

- 前端：http://localhost:5173
- 后端：http://localhost:3001
- API 健康检查：http://localhost:3001/health

## API 测试

### 用户注册

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234",
    "firstName": "测试",
    "lastName": "用户"
  }'
```

### 用户登录

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234"
  }'
```

## 常见问题

### Q: pnpm 命令不存在

安装 pnpm:
```bash
npm install -g pnpm
```

### Q: 端口被占用

修改对应服务的端口：
- 前端：编辑 `packages/frontend/vite.config.ts` 中的 `server.port`
- 后端：编辑 `.env` 中的 `PORT`

### Q: 数据库连接失败

检查 PostgreSQL 服务是否运行：
```bash
# macOS
brew services list

# Linux
systemctl status postgresql
```

## 下一步开发任务

第一阶段已完成，接下来需要实现：

1. ✅ ~~项目结构初始化~~
2. ✅ ~~用户认证功能~~
3. ⏳ 用户管理 CRUD 接口和页面
4. ⏳ 角色管理功能
5. ⏳ 部门管理功能
6. ⏳ 完整的权限校验中间件
7. ⏳ 邮箱验证功能集成 SMTP

请继续按照 `.monkeycode/specs/user-auth-module/tasklist.md` 中的任务列表完成剩余功能。
