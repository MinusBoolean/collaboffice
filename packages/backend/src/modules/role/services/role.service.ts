import { prisma } from '../../../common/db.js';

export interface CreateRoleInput {
  name: string;
  description?: string;
  permissions?: string[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
  permissions?: string[];
}

export class RoleService {
  async findAll() {
    const roles = await prisma.role.findMany({
      include: {
        users: {
          select: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions as string[],
      userCount: role.users.length,
      users: role.users.map((ur) => ur.user),
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    }));
  }

  async findById(id: string) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: {
        users: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!role) {
      throw new Error('角色不存在');
    }

    return {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions as string[],
      users: role.users.map((ur) => ur.user),
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  async create(input: CreateRoleInput) {
    const { name, description, permissions = [] } = input;

    // 检查角色名是否已存在
    const existingRole = await prisma.role.findUnique({
      where: { name },
    });

    if (existingRole) {
      throw new Error('角色名已存在');
    }

    const role = await prisma.role.create({
      data: {
        name,
        description,
        permissions,
      },
      include: {
        users: {
          include: {
            user: true,
          },
        },
      },
    });

    return {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions as string[],
      userCount: role.users.length,
      createdAt: role.createdAt,
    };
  }

  async update(id: string, input: UpdateRoleInput) {
    const existingRole = await prisma.role.findUnique({
      where: { id },
    });

    if (!existingRole) {
      throw new Error('角色不存在');
    }

    // 如果修改角色名，检查是否重复
    if (input.name && input.name !== existingRole.name) {
      const duplicate = await prisma.role.findUnique({
        where: { name: input.name },
      });

      if (duplicate) {
        throw new Error('角色名已存在');
      }
    }

    const role = await prisma.role.update({
      where: { id },
      data: input,
      include: {
        users: {
          include: {
            user: true,
          },
        },
      },
    });

    return {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions as string[],
      userCount: role.users.length,
      updatedAt: role.updatedAt,
    };
  }

  async delete(id: string) {
    const existingRole = await prisma.role.findUnique({
      where: { id },
    });

    if (!existingRole) {
      throw new Error('角色不存在');
    }

    // 检查是否有用户使用该角色
    const userCount = await prisma.userRole.count({
      where: { roleId: id },
    });

    if (userCount > 0) {
      throw new Error(`无法删除角色：仍有 ${userCount} 个用户使用该角色`);
    }

    await prisma.role.delete({
      where: { id },
    });

    return { success: true };
  }

  // 获取所有可用的权限点
  getAvailablePermissions() {
    return [
      { module: 'user', label: '用户管理', actions: ['create', 'read', 'update', 'delete'] },
      { module: 'role', label: '角色管理', actions: ['create', 'read', 'update', 'delete'] },
      { module: 'department', label: '部门管理', actions: ['create', 'read', 'update', 'delete'] },
      { module: 'task', label: '任务管理', actions: ['create', 'read', 'update', 'delete'] },
      { module: 'document', label: '文档管理', actions: ['create', 'read', 'update', 'delete'] },
      { module: 'chat', label: '即时通讯', actions: ['send', 'read', 'delete'] },
      { module: 'calendar', label: '日程管理', actions: ['create', 'read', 'update', 'delete'] },
    ];
  }
}
