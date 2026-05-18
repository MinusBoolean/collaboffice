import { prisma } from '../../../common/db.js';

export interface CreateTagInput {
  name: string;
  color?: string;
}

export class TagService {
  async findAll() {
    const tags = await prisma.taskTag.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      color: tag.color,
      createdAt: tag.createdAt,
    }));
  }

  async findById(id: string) {
    const tag = await prisma.taskTag.findUnique({
      where: { id },
    });

    if (!tag) {
      throw new Error('标签不存在');
    }

    return {
      id: tag.id,
      name: tag.name,
      color: tag.color,
      createdAt: tag.createdAt,
    };
  }

  async create(input: CreateTagInput) {
    const { name, color = '#1890ff' } = input;

    // 检查标签名是否已存在
    const existing = await prisma.taskTag.findUnique({
      where: { name },
    });

    if (existing) {
      throw new Error('标签名已存在');
    }

    const tag = await prisma.taskTag.create({
      data: {
        name,
        color,
      },
    });

    return {
      id: tag.id,
      name: tag.name,
      color: tag.color,
      createdAt: tag.createdAt,
    };
  }

  async update(id: string, input: Partial<CreateTagInput>) {
    const existing = await prisma.taskTag.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error('标签不存在');
    }

    // 如果修改名称，检查是否重复
    if (input.name && input.name !== existing.name) {
      const duplicate = await prisma.taskTag.findUnique({
        where: { name: input.name },
      });

      if (duplicate) {
        throw new Error('标签名已存在');
      }
    }

    const tag = await prisma.taskTag.update({
      where: { id },
      data: input,
    });

    return {
      id: tag.id,
      name: tag.name,
      color: tag.color,
      updatedAt: tag.updatedAt,
    };
  }

  async delete(id: string) {
    const existing = await prisma.taskTag.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error('标签不存在');
    }

    await prisma.taskTag.delete({
      where: { id },
    });

    return { success: true };
  }
}
