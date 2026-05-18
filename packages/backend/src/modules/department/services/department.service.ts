import { prisma } from '../../../common/db.js';

export interface CreateDepartmentInput {
  name: string;
  code: string;
  description?: string;
  parentId?: string;
  managerId?: string;
  sortOrder?: number;
}

export interface UpdateDepartmentInput {
  name?: string;
  code?: string;
  description?: string;
  parentId?: string;
  managerId?: string;
  sortOrder?: number;
}

export class DepartmentService {
  async findAllTree() {
    const departments = await prisma.department.findMany({
      where: { parentId: null },
      include: {
        manager: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        children: {
          include: {
            manager: {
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
      orderBy: { sortOrder: 'asc' },
    });

    return this.buildTree(departments);
  }

  private buildTree(departments: any[]) {
    return departments.map((dept) => ({
      id: dept.id,
      name: dept.name,
      code: dept.code,
      description: dept.description,
      level: dept.level,
      sortOrder: dept.sortOrder,
      manager: dept.manager,
      children: dept.children ? this.buildTree(dept.children) : [],
      createdAt: dept.createdAt,
      updatedAt: dept.updatedAt,
    }));
  }

  async findById(id: string) {
    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        manager: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        parent: true,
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
        children: true,
      },
    });

    if (!department) {
      throw new Error('部门不存在');
    }

    return {
      id: department.id,
      name: department.name,
      code: department.code,
      description: department.description,
      level: department.level,
      parentId: department.parentId,
      parent: department.parent,
      manager: department.manager,
      userCount: department.users.length,
      users: department.users.map((ud) => ud.user),
      childrenCount: department.children.length,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt,
    };
  }

  async create(input: CreateDepartmentInput) {
    const { name, code, description, parentId, managerId, sortOrder = 0 } = input;

    // 检查部门编码是否已存在
    const existing = await prisma.department.findUnique({
      where: { code },
    });

    if (existing) {
      throw new Error('部门编码已存在');
    }

    // 计算层级
    let level = 1;
    if (parentId) {
      const parent = await prisma.department.findUnique({
        where: { id: parentId },
      });

      if (!parent) {
        throw new Error('父部门不存在');
      }

      level = parent.level + 1;
    }

    const department = await prisma.department.create({
      data: {
        name,
        code,
        description,
        parentId,
        managerId,
        level,
        sortOrder,
      },
      include: {
        manager: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        parent: true,
      },
    });

    return {
      id: department.id,
      name: department.name,
      code: department.code,
      description: department.description,
      level: department.level,
      parentId: department.parentId,
      parent: department.parent,
      manager: department.manager,
      createdAt: department.createdAt,
    };
  }

  async update(id: string, input: UpdateDepartmentInput) {
    const existing = await prisma.department.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error('部门不存在');
    }

    // 检查部门编码是否重复
    if (input.code && input.code !== existing.code) {
      const duplicate = await prisma.department.findUnique({
        where: { code: input.code },
      });

      if (duplicate) {
        throw new Error('部门编码已存在');
      }
    }

    // 不能将自己设为父部门
    if (input.parentId === id) {
      throw new Error('不能将自己设为父部门');
    }

    // 如果修改父部门，需要检查是否会形成循环
    let level = existing.level;
    if (input.parentId) {
      const parent = await prisma.department.findUnique({
        where: { id: input.parentId },
      });

      if (!parent) {
        throw new Error('父部门不存在');
      }

      level = parent.level + 1;

      // 检查是否是自己的子部门
      if (parent.id === id || this.isChildOf(parent, id)) {
        throw new Error('不能将子部门设为父部门');
      }
    }

    const department = await prisma.department.update({
      where: { id },
      data: {
        ...input,
        level,
      },
      include: {
        manager: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        parent: true,
      },
    });

    return {
      id: department.id,
      name: department.name,
      code: department.code,
      description: department.description,
      level: department.level,
      parentId: department.parentId,
      parent: department.parent,
      manager: department.manager,
      updatedAt: department.updatedAt,
    };
  }

  private async isChildOf(parent: any, childId: string): Promise<boolean> {
    if (!parent) return false;
    if (parent.id === childId) return true;

    const children = await prisma.department.findMany({
      where: { parentId: parent.id },
    });

    return children.some((child) => this.isChildOf(child, childId));
  }

  async delete(id: string) {
    const existing = await prisma.department.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error('部门不存在');
    }

    // 检查是否有子部门
    const childrenCount = await prisma.department.count({
      where: { parentId: id },
    });

    if (childrenCount > 0) {
      throw new Error(`无法删除部门：该部门下仍有 ${childrenCount} 个子部门`);
    }

    // 检查是否有用户
    const userCount = await prisma.userDepartment.count({
      where: { departmentId: id },
    });

    if (userCount > 0) {
      throw new Error(`无法删除部门：仍有 ${userCount} 个用户属于该部门`);
    }

    await prisma.department.delete({
      where: { id },
    });

    return { success: true };
  }

  async getAllDepartments() {
    const departments = await prisma.department.findMany({
      orderBy: [{ level: 'asc' }, { sortOrder: 'asc' }],
    });

    return departments.map((dept) => ({
      id: dept.id,
      name: dept.name,
      code: dept.code,
      level: dept.level,
      parentId: dept.parentId,
    }));
  }
}
