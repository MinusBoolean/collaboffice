# API 接口文档

## 基础信息

- **Base URL**: `http://localhost:3001/api`
- **认证方式**: JWT Bearer Token
- **请求格式**: `application/json`

---

## 认证模块

### 1. 用户注册

**接口**: `POST /auth/register`

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "Test1234",
  "firstName": "测试",
  "lastName": "用户"
}
```

**响应**:
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "测试",
      "lastName": "用户",
      "status": "PENDING"
    },
    "message": "注册成功，请检查邮箱验证邮件"
  }
}
```

---

### 2. 用户登录

**接口**: `POST /auth/login`

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "Test1234"
}
```

**响应**:
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "测试",
      "lastName": "用户",
      "roles": ["user", "admin"]
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

### 3. 刷新 Token

**接口**: `POST /auth/refresh`

**请求体**:
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**响应**:
```json
{
  "data": {
    "accessToken": "eyJhbGc..."
  }
}
```

---

### 4. 邮箱验证

**接口**: `POST /auth/verify-email`

**请求体**:
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

---

## 用户管理模块

### 1. 获取用户列表

**接口**: `GET /users`

**查询参数**:
- `page`: 页码（默认 1）
- `pageSize`: 每页数量（默认 10）
- `search`: 搜索关键词（邮箱/姓名）
- `status`: 状态筛选（PENDING/ACTIVE/INACTIVE/SUSPENDED）
- `roleId`: 角色筛选
- `departmentId`: 部门筛选

**响应**:
```json
{
  "data": {
    "users": [
      {
        "id": "uuid",
        "email": "user@example.com",
        "firstName": "测试",
        "lastName": "用户",
        "status": "ACTIVE",
        "roles": [{"id": "uuid", "name": "管理员"}],
        "departments": [{"id": "uuid", "name": "技术部"}],
        "createdAt": "2026-02-18T10:00:00Z"
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 10
  }
}
```

---

### 2. 获取用户详情

**接口**: `GET /users/:id`

---

### 3. 创建用户

**接口**: `POST /users`

**请求体**:
```json
{
  "email": "newuser@example.com",
  "password": "Test1234",
  "firstName": "新",
  "lastName": "用户",
  "roleIds": ["uuid1", "uuid2"],
  "departmentIds": ["uuid3"]
}
```

---

### 4. 更新用户

**接口**: `PUT /users/:id`

**请求体**:
```json
{
  "firstName": "更新后的名字",
  "status": "ACTIVE",
  "roleIds": ["uuid1"],
  "departmentIds": ["uuid2", "uuid3"]
}
```

---

### 5. 删除用户

**接口**: `DELETE /users/:id`

**说明**: 软删除，将用户状态设置为 INACTIVE

---

## 角色管理模块

### 1. 获取角色列表

**接口**: `GET /roles`

**响应**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "管理员",
      "description": "系统管理员角色",
      "permissions": ["user:create", "user:read", "user:update"],
      "userCount": 5,
      "createdAt": "2026-02-18T10:00:00Z"
    }
  ]
}
```

---

### 2. 获取权限列表

**接口**: `GET /roles/permissions`

**响应**:
```json
{
  "data": [
    {
      "module": "user",
      "label": "用户管理",
      "actions": ["create", "read", "update", "delete"]
    },
    {
      "module": "role",
      "label": "角色管理",
      "actions": ["create", "read", "update", "delete"]
    }
  ]
}
```

---

### 3. 创建角色

**接口**: `POST /roles`

**请求体**:
```json
{
  "name": "超级管理员",
  "description": "拥有所有权限",
  "permissions": ["user:*", "role:*", "department:*"]
}
```

---

### 4. 更新角色

**接口**: `PUT /roles/:id`

---

### 5. 删除角色

**接口**: `DELETE /roles/:id`

**说明**: 如果有用户使用该角色，删除会失败

---

## 部门管理模块

### 1. 获取部门树

**接口**: `GET /departments/tree`

**响应**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "总公司",
      "code": "HQ",
      "level": 1,
      "manager": {
        "id": "uuid",
        "email": "ceo@example.com",
        "firstName": "CEO",
        "lastName": "张"
      },
      "children": [
        {
          "id": "uuid",
          "name": "技术部",
          "code": "TECH",
          "level": 2,
          "children": []
        }
      ]
    }
  ]
}
```

---

### 2. 获取所有部门（扁平列表）

**接口**: `GET /departments/all`

**用途**: 用于下拉选择框

---

### 3. 创建部门

**接口**: `POST /departments`

**请求体**:
```json
{
  "name": "技术部",
  "code": "TECH",
  "description": "技术研发部门",
  "parentId": "uuid",
  "managerId": "uuid",
  "sortOrder": 0
}
```

---

### 4. 更新部门

**接口**: `PUT /departments/:id`

---

### 5. 删除部门

**接口**: `DELETE /departments/:id`

**说明**: 如果有子部门或用户，删除会失败

---

## 错误响应

所有接口错误统一返回格式：

```json
{
  "error": {
    "message": "错误描述信息"
  }
}
```

**常见错误码**:
- `400`: 请求参数错误
- `401`: 未授权（Token 缺失或过期）
- `404`: 资源不存在
- `500`: 服务器内部错误

---

## cURL 测试示例

### 登录
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123"
  }'
```

### 获取用户列表
```bash
curl -X GET "http://localhost:3001/api/users?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 创建角色
```bash
curl -X POST http://localhost:3001/api/roles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "普通用户",
    "description": "普通用户角色",
    "permissions": ["user:read"]
  }'
```

---

**文档版本**: v1.0
**最后更新**: 2026-02-18
