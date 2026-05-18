import { prisma } from '../../../common/db.js';

export interface CreateDocumentInput {
  title: string;
  content?: string;
  parentId?: string;
  categoryId?: string;
}

export interface UpdateDocumentInput {
  title?: string;
  content?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  categoryId?: string;
}

export interface QueryOptions {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  status?: string;
  creatorId?: string;
}

export class DocumentService {
  async findAll(options: QueryOptions, currentUserId: string) {
    const {
      page = 1,
      pageSize = 20,
      search,
      categoryId,
      status,
      creatorId,
    } = options;

    const skip = (page - 1) * pageSize;
    const where: any = {
      isDeleted: false,
    };

    // 搜索条件
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }

    // 分类筛选
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // 状态筛选
    if (status) {
      where.status = status;
    }

    // 创建者筛选
    if (creatorId) {
      where.creatorId = creatorId;
    }

    // 权限过滤：只显示有读权限的文档
    where.permissions = {
      OR: [
        { userId: currentUserId, canRead: true },
        { document: { creatorId: currentUserId } },
      ],
    };

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          creator: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          category: true,
          parent: {
            select: {
              id: true,
              title: true,
            },
          },
          _count: {
            select: {
              versions: true,
              favorites: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.document.count({ where }),
    ]);

    return {
      documents: documents.map((doc) => ({
        id: doc.id,
        title: doc.title,
        content: doc.content.substring(0, 200) + (doc.content.length > 200 ? '...' : ''),
        status: doc.status,
        creator: doc.creator,
        category: doc.category,
        parent: doc.parent,
        versionCount: doc._count.versions,
        favoriteCount: doc._count.favorites,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      })),
      total,
      page,
      pageSize,
    };
  }

  async findById(id: string, currentUserId: string) {
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        category: true,
        parent: {
          select: {
            id: true,
            title: true,
          },
        },
        children: {
          select: {
            id: true,
            title: true,
            status: true,
            updatedAt: true,
          },
        },
        versions: {
          orderBy: { version: 'desc' },
          take: 10,
          include: {
            creator: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        permissions: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
            role: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!document || document.isDeleted) {
      throw new Error('文档不存在');
    }

    // 检查权限
    const hasPermission = await this.checkPermission(id, currentUserId, 'canRead');
    if (!hasPermission) {
      throw new Error('无权限查看该文档');
    }

    return {
      id: document.id,
      title: document.title,
      content: document.content,
      status: document.status,
      creator: document.creator,
      category: document.category,
      parent: document.parent,
      children: document.children,
      versions: document.versions.map((v) => ({
        id: v.id,
        version: v.version,
        summary: v.summary,
        createdById: v.createdById,
        creator: v.creator,
        createdAt: v.createdAt,
      })),
      permissions: document.permissions,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
  }

  async create(input: CreateDocumentInput, creatorId: string) {
    const { title, content = '', parentId, categoryId } = input;

    const document = await prisma.document.create({
      data: {
        title,
        content,
        parentId,
        categoryId,
        creatorId,
        status: 'DRAFT',
      },
      include: {
        creator: true,
        category: true,
      },
    });

    // 创建初始版本
    await prisma.documentVersion.create({
      data: {
        documentId: document.id,
        version: 1,
        content,
        summary: '初始版本',
        createdById: creatorId,
      },
    });

    // 创建者自动拥有所有权限
    await prisma.documentPermission.create({
      data: {
        documentId: document.id,
        userId: creatorId,
        canRead: true,
        canWrite: true,
        canDelete: true,
        canShare: true,
        inheritFromParent: false,
      },
    });

    return {
      id: document.id,
      title: document.title,
      content: document.content,
      status: document.status,
      creator: document.creator,
      category: document.category,
      createdAt: document.createdAt,
    };
  }

  async update(id: string, input: UpdateDocumentInput, currentUserId: string) {
    const existing = await prisma.document.findUnique({
      where: { id },
    });

    if (!existing || existing.isDeleted) {
      throw new Error('文档不存在');
    }

    // 检查写权限
    const hasPermission = await this.checkPermission(id, currentUserId, 'canWrite');
    if (!hasPermission) {
      throw new Error('无权限编辑该文档');
    }

    const document = await prisma.document.update({
      where: { id },
      data: input,
      include: {
        creator: true,
        category: true,
      },
    });

    // 如果内容发生变化，自动创建新版本
    if (input.content && input.content !== existing.content) {
      const latestVersion = await prisma.documentVersion.findFirst({
        where: { documentId: id },
        orderBy: { version: 'desc' },
      });

      await prisma.documentVersion.create({
        data: {
          documentId: id,
          version: (latestVersion?.version || 0) + 1,
          content: input.content,
          summary: '自动保存',
          createdById: currentUserId,
        },
      });
    }

    return {
      id: document.id,
      title: document.title,
      content: document.content,
      status: document.status,
      creator: document.creator,
      category: document.category,
      updatedAt: document.updatedAt,
    };
  }

  async delete(id: string, currentUserId: string) {
    const existing = await prisma.document.findUnique({
      where: { id },
    });

    if (!existing || existing.isDeleted) {
      throw new Error('文档不存在');
    }

    // 检查删除权限
    const hasPermission = await this.checkPermission(id, currentUserId, 'canDelete');
    if (!hasPermission) {
      throw new Error('无权限删除该文档');
    }

    // 软删除
    await prisma.document.update({
      where: { id },
      data: { isDeleted: true },
    });

    return { success: true };
  }

  async getTree(currentUserId: string, categoryId?: string) {
    const where: any = {
      isDeleted: false,
      parentId: null,
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const documents = await prisma.document.findMany({
      where,
      include: {
        children: {
          where: { isDeleted: false },
          include: {
            children: {
              where: { isDeleted: false },
            },
          },
        },
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return this.buildTree(documents, currentUserId);
  }

  private buildTree(documents: any[], currentUserId: string) {
    return documents.map((doc) => ({
      id: doc.id,
      title: doc.title,
      status: doc.status,
      creator: doc.creator,
      updatedAt: doc.updatedAt,
      children: doc.children ? this.buildTree(doc.children, currentUserId) : [],
    }));
  }

  async checkPermission(documentId: string, userId: string, permission: 'canRead' | 'canWrite' | 'canDelete' | 'canShare'): Promise<boolean> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: {
        permissions: true,
        creator: true,
      },
    });

    if (!document) return false;

    // 创建者拥有所有权限
    if (document.creatorId === userId) return true;

    // 检查直接权限
    const directPermission = document.permissions.find(
      (p) => p.userId === userId && !p.inheritFromParent
    );

    if (directPermission) {
      return directPermission[permission];
    }

    // 检查继承权限
    if (document.parentId) {
      return this.checkPermission(document.parentId, userId, permission);
    }

    return false;
  }

  async getVersion(documentId: string, version: number, currentUserId: string) {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document || document.isDeleted) {
      throw new Error('文档不存在');
    }

    const versionRecord = await prisma.documentVersion.findUnique({
      where: {
        documentId_version: {
          documentId,
          version,
        },
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!versionRecord) {
      throw new Error('版本不存在');
    }

    return {
      id: versionRecord.id,
      version: versionRecord.version,
      content: versionRecord.content,
      summary: versionRecord.summary,
      creator: versionRecord.creator,
      createdAt: versionRecord.createdAt,
    };
  }

  async rollbackToVersion(documentId: string, versionId: string, currentUserId: string) {
    const version = await prisma.documentVersion.findUnique({
      where: { id: versionId },
    });

    if (!version || version.documentId !== documentId) {
      throw new Error('版本不存在');
    }

    // 恢复内容
    await this.update(documentId, { content: version.content }, currentUserId);

    return { success: true };
  }
}
