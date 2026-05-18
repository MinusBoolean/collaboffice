# 第一阶段：用户与权限模块 - 实施计划

## 模块概述

**模块名称**: 用户与权限管理模块（User & Auth Module）

**依赖关系**: 无（独立基础模块）

**核心目标**: 实现完整的用户认证、授权、角色权限管理和部门组织架构

---

## 任务列表

### 1. 初始化项目结构

- [ ] 1.1 创建 Monorepo 项目结构
  - 使用 pnpm workspace 或 npm workspace
  - 创建 `packages/frontend` 和 `packages/backend` 目录
  - 配置根目录 `package.json` 和 `pnpm-workspace.yaml`

- [ ] 1.2 初始化后端项目
  - 使用 Express.js + TypeScript
  - 配置 ESLint、Prettier
  - 设置 nodemon 热重载
  - 配置路径别名（@modules, @common, @middleware）

- [ ] 1.3 初始化前端项目
  - 使用 Vite + React + TypeScript
  - 配置 ESLint、Prettier
  - 设置组件库（Ant Design 或 Material-UI）
  - 配置路径别名（@modules, @shared, @services）

- [ ] 1.4 设置 Docker 开发环境
  - 创建 `docker-compose.yml`（PostgreSQL、Redis）
  - 创建 `.env.example` 模板文件
  - 编写 Dockerfile（前端、后端）

---

### 2. 数据库设计与实现

- [ ] 2.1 设计用户与权限数据库 Schema
  - 用户表（users）：id, email, password_hash, status, created_at, updated_at
  - 角色表（roles）：id, name, description, permissions
  - 用户角色关联表（user_roles）：user_id, role_id
  - 部门表（departments）：id, name, parent_id, manager_id
  - 用户部门关联表（user_departments）：user_id, department_id

- [ ] 2.2 配置 Prisma ORM
  - 安装 Prisma CLI 和 Client
  - 编写 `schema.prisma` 文件
  - 配置数据库连接字符串

- [ ] 2.3 生成数据库迁移
  - 执行 `prisma migrate dev` 创建初始迁移
  - 生成 Prisma Client

- [ ]* 2.4 为数据模型编写单元测试
  - 测试用户模型的唯一性约束
  - 测试角色与用户的关联关系
  - 测试部门的树形结构

---

### 3. 后端核心功能实现

- [ ] 3.1 实现用户认证服务
  - 用户注册（含密码加密 bcrypt）
  - 用户登录（JWT Token 生成）
  - Token 刷新机制
  - 密码重置（邮箱验证）

- [ ] 3.2 实现 JWT 认证中间件
  - Token 验证中间件
  - 角色权限校验中间件
  - 请求用户信息注入

- [ ] 3.3 实现用户管理 API
  - GET /api/users - 获取用户列表（分页、筛选）
  - GET /api/users/:id - 获取用户详情
  - POST /api/users - 创建用户
  - PUT /api/users/:id - 更新用户
  - DELETE /api/users/:id - 删除用户（软删除）

- [ ] 3.4 实现角色权限 API
  - GET /api/roles - 获取角色列表
  - POST /api/roles - 创建角色
  - PUT /api/roles/:id - 更新角色权限
  - DELETE /api/roles/:id - 删除角色

- [ ] 3.5 实现部门管理 API
  - GET /api/departments - 获取部门树
  - POST /api/departments - 创建部门
  - PUT /api/departments/:id - 更新部门
  - DELETE /api/departments/:id - 删除部门

- [ ] 3.6 实现邮箱服务
  - 配置 SMTP 或第三方邮件服务
  - 实现邮件发送工具函数
  - 实现邮箱验证模板

---

### 4. 前端界面实现

- [ ] 4.1 创建基础布局组件
  - 主布局（侧边栏 + 顶栏 + 内容区）
  - 导航菜单组件
  - 用户信息下拉菜单

- [ ] 4.2 实现认证页面
  - 登录页面（表单验证、错误提示）
  - 注册页面
  - 忘记密码页面
  - 邮箱验证页面

- [ ] 4.3 实现用户管理页面
  - 用户列表页（表格、分页、搜索、筛选）
  - 用户详情页
  - 用户创建/编辑表单（模态框）

- [ ] 4.4 实现角色管理页面
  - 角色列表页
  - 角色创建/编辑表单
  - 权限勾选组件（树形权限选择器）

- [ ] 4.5 实现部门管理页面
  - 部门树形展示
  - 部门创建/编辑表单
  - 部门拖拽排序（可选）

---

### 5. 状态管理与服务层

- [ ] 5.1 配置前端状态管理
  - 使用 Zustand 或 Redux Toolkit
  - 创建用户 Store（登录状态、用户信息）
  - 创建权限 Store（用户权限缓存）

- [ ] 5.2 实现 API 服务层
  - 配置 Axios 实例（拦截器、Token 注入）
  - 实现认证服务（login, register, logout）
  - 实现用户服务（CRUD 操作）
  - 实现角色服务
  - 实现部门服务

- [ ] 5.3 实现路由守卫
  - 创建受保护路由组件
  - 基于角色的路由权限控制
  - 未登录重定向到登录页

---

### 6. 检查点 - 模块集成测试

- [ ] 6.1 确保所有后端 API 测试通过
  - 使用 Jest + Supertest
  - 测试认证流程
  - 测试 CRUD 操作
  - 测试权限校验

- [ ] 6.2 确保前端页面功能正常
  - 手动测试登录/注册流程
  - 测试用户管理 CRUD
  - 测试角色分配
  - 测试部门管理

- [ ] 6.3 前后端联调验证
  - 确认接口数据格式一致
  - 确认错误处理一致
  - 确认权限控制生效

---

### 7. 文档与部署

- [ ] 7.1 编写 API 文档
  - 使用 Swagger/OpenAPI
  - 自动生成 API 文档
  - 添加接口示例

- [ ] 7.2 编写部署文档
  - 环境变量配置说明
  - 数据库初始化步骤
  - 生产环境部署指南

- [ ] 7.3 提交代码到 Git
  - 创建分支 `260218-feat-auth-module`
  - 提交所有代码
  - 推送远程仓库

---

## 技术细节说明

### 密码加密
- 使用 bcryptjs
- Salt rounds: 10
- 密码强度验证（最少 8 位，包含大小写字母和数字）

### JWT Token
- Access Token: 15 分钟过期
- Refresh Token: 7 天过期
- Token 存储在 HttpOnly Cookie 中

### 权限模型
- RBAC（基于角色的访问控制）
- 权限点格式：`module:action:resource`（如 `user:create:all`）
- 支持多角色

### 部门架构
- 支持无限层级
- 使用 parent_id 实现树形结构
- 支持用户属于多个部门

---

## 预计工作量

- 后端开发：3 天
- 前端开发：3 天
- 联调测试：1 天
- **总计**: 7 天

---

**创建日期**: 2026-02-18
**负责人**: Backend Agent, Frontend Agent, Database Agent
