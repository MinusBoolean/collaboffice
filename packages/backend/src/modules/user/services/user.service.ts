import { prisma } from '../../../common/db.js';

export interface CreateUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleIds?: string[];
  departmentIds?: string[];
}

export interface UpdateUserInput {
  email?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status?: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  roleIds?: string[];
  departmentIds?: string[];
}

export interface QueryOptions {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  roleId?: string;
  departmentId?: string;
}

export class UserService {
  async findAll(options: QueryOptions) {
    const {
      page = 1,
      pageSize = 10,
      search,
      status,
      roleId,
      departmentId,
    } = options;

    const skip = (page - 1) * pageSize;
    const where: any = {};

    // 搜索条件
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { firstName: { contains: search } },
        { lastName: { contains: search } },
      ];
    }

    // 状态筛选
    if (status) {
      where.status = status;
    }

    // 角色筛选
    if (roleId) {
      where.roles = {
        some: { roleId },
      };
    }

    // 部门筛选
    if (departmentId) {
      where.departments = {
        some: { departmentId },
      };
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          roles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          departments: {
            include: {
              department: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users: users.map((user) => ({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        status: user.status,
        roles: user.roles.map((ur) => ur.role),
        departments: user.departments.map((ud) => ud.department),
        createdAt: user.createdAt,
      })),
      total,
      page,
      pageSize,
    };
  }

  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
        departments: {
          include: {
            department: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      status: user.status,
      roles: user.roles.map((ur) => ur.role),
      departments: user.departments.map((ud) => ud.department),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async create(input: CreateUserInput) {
    const { email, password, firstName, lastName, roleIds = [], departmentIds = [] } = input;

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('邮箱已被注册');
    }

    // 密码加密
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户并关联角色和部门
    const user = await prisma.user.create({
      data: {
        email,
        password: passwordHash,
        firstName,
        lastName,
        status: 'PENDING',
        roles: roleIds.length > 0 ? {
          create: roleIds.map((roleId) => ({ roleId })),
        } : undefined,
        departments: departmentIds.length > 0 ? {
          create: departmentIds.map((departmentId) => ({
            departmentId,
            isPrimary: departmentIds.indexOf(departmentId) === 0,
          })),
        } : undefined,
      },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
        departments: {
          include: {
            department: true,
          },
        },
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      roles: user.roles.map((ur) => ur.role),
      departments: user.departments.map((ud) => ud.department),
      createdAt: user.createdAt,
    };
  }

  async update(id: string, input: UpdateUserInput) {
    const { roleIds, departmentIds, ...userData } = input;

    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new Error('用户不存在');
    }

    // 如果需要更新密码
    let passwordHash: string | undefined;
    if (input.password) {
      const bcrypt = await import('bcryptjs');
      passwordHash = await bcrypt.hash(input.password, 10);
    }

    // 更新用户信息和关联
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...userData,
        password: passwordHash,
        roles: roleIds ? {
          deleteMany: {},
          create: roleIds.map((roleId) => ({ roleId })),
        } : undefined,
        departments: departmentIds ? {
          deleteMany: {},
          create: departmentIds.map((departmentId, index) => ({
            departmentId,
            isPrimary: index === 0,
          })),
        } : undefined,
      },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
        departments: {
          include: {
            department: true,
          },
        },
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      status: user.status,
      roles: user.roles.map((ur) => ur.role),
      departments: user.departments.map((ud) => ud.department),
      updatedAt: user.updatedAt,
    };
  }

  async delete(id: string) {
    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new Error('用户不存在');
    }

    // 软删除：将状态设置为 INACTIVE
    await prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });

    return { success: true };
  }
}
