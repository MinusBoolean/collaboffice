import { prisma } from '../../../common/db.js';

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
  assigneeId?: string;
  tagIds?: string[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
  assigneeId?: string;
  completedAt?: string;
  tagIds?: string[];
}

export interface QueryOptions {
  page?: number;
  pageSize?: number;
  status?: string;
  priority?: string;
  assigneeId?: string;
  creatorId?: string;
  search?: string;
  tagId?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
}

export class TaskService {
  async findAll(options: QueryOptions, currentUserId: string) {
    const {
      page = 1,
      pageSize = 10,
      status,
      priority,
      assigneeId,
      creatorId,
      search,
      tagId,
      dueDateFrom,
      dueDateTo,
    } = options;

    const skip = (page - 1) * pageSize;
    const where: any = {};

    // 搜索条件
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    // 状态筛选
    if (status) {
      where.status = status;
    }

    // 优先级筛选
    if (priority) {
      where.priority = priority;
    }

    // 负责人筛选
    if (assigneeId) {
      where.assigneeId = assigneeId;
    }

    // 创建者筛选
    if (creatorId) {
      where.creatorId = creatorId;
    }

    // 标签筛选
    if (tagId) {
      where.tags = {
        some: { tagId },
      };
    }

    // 截止日期范围
    if (dueDateFrom || dueDateTo) {
      where.dueDate = {};
      if (dueDateFrom) where.dueDate.gte = new Date(dueDateFrom);
      if (dueDateTo) where.dueDate.lte = new Date(dueDateTo);
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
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
          assignee: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          tags: {
            include: {
              tag: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map((task) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        completedAt: task.completedAt,
        creator: task.creator,
        assignee: task.assignee,
        tags: task.tags.map((t) => t.tag),
        commentCount: task._count.comments,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      })),
      total,
      page,
      pageSize,
    };
  }

  async findById(id: string) {
    const task = await prisma.task.findUnique({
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
        assignee: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
        comments: {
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
          orderBy: { createdAt: 'asc' },
        },
        history: {
          include: {
            changedBy: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { changedAt: 'desc' },
        },
      },
    });

    if (!task) {
      throw new Error('任务不存在');
    }

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      completedAt: task.completedAt,
      creator: task.creator,
      assignee: task.assignee,
      tags: task.tags.map((t) => t.tag),
      comments: task.comments.map((c) => ({
        id: c.id,
        content: c.content,
        user: c.user,
        parentId: c.parentId,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
      history: task.history.map((h) => ({
        id: h.id,
        fromStatus: h.fromStatus,
        toStatus: h.toStatus,
        changedBy: h.changedBy,
        changedAt: h.changedAt,
        comment: h.comment,
      })),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  async create(input: CreateTaskInput, creatorId: string) {
    const { title, description, status, priority, dueDate, assigneeId, tagIds = [] } = input;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        creatorId,
        assigneeId,
        tags: tagIds.length > 0 ? {
          create: tagIds.map((tagId) => ({ tagId })),
        } : undefined,
      },
      include: {
        creator: true,
        assignee: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // 记录创建历史
    await prisma.taskHistory.create({
      data: {
        taskId: task.id,
        toStatus: task.status,
        changedById: creatorId,
        comment: '任务创建',
      },
    });

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      creator: task.creator,
      assignee: task.assignee,
      tags: task.tags.map((t) => t.tag),
      createdAt: task.createdAt,
    };
  }

  async update(id: string, input: UpdateTaskInput, currentUserId: string) {
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      throw new Error('任务不存在');
    }

    const { tagIds, status, ...taskData } = input;

    // 如果状态发生变化，记录历史
    if (status && status !== existingTask.status) {
      await prisma.taskHistory.create({
        data: {
          taskId: id,
          fromStatus: existingTask.status,
          toStatus: status,
          changedById: currentUserId,
        },
      });
    }

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...taskData,
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
        completedAt: status === 'DONE' ? new Date() : null,
        tags: tagIds ? {
          deleteMany: {},
          create: tagIds.map((tagId) => ({ tagId })),
        } : undefined,
      },
      include: {
        creator: true,
        assignee: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      completedAt: task.completedAt,
      creator: task.creator,
      assignee: task.assignee,
      tags: task.tags.map((t) => t.tag),
      updatedAt: task.updatedAt,
    };
  }

  async assign(taskId: string, assigneeId: string, operatorId: string) {
    const task = await this.update(taskId, { assigneeId }, operatorId);
    return task;
  }

  async updateStatus(taskId: string, status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE', operatorId: string, comment?: string) {
    const existingTask = await prisma.task.findUnique({
      where: { taskId },
    });

    if (!existingTask) {
      throw new Error('任务不存在');
    }

    await prisma.taskHistory.create({
      data: {
        taskId,
        fromStatus: existingTask.status,
        toStatus: status,
        changedById: operatorId,
        comment,
      },
    });

    return this.update(taskId, { status }, operatorId);
  }

  async delete(id: string) {
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      throw new Error('任务不存在');
    }

    await prisma.task.delete({
      where: { id },
    });

    return { success: true };
  }

  // 获取看板数据（按状态分组）
  async getBoardData(currentUserId: string) {
    const tasks = await prisma.task.findMany({
      where: {},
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
        assignee: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 按状态分组
    const boardData: Record<string, any[]> = {
      TODO: [],
      IN_PROGRESS: [],
      REVIEW: [],
      DONE: [],
    };

    tasks.forEach((task) => {
      boardData[task.status].push({
        id: task.id,
        title: task.title,
        priority: task.priority,
        dueDate: task.dueDate,
        assignee: task.assignee,
        tags: task.tags.map((t) => t.tag),
        createdAt: task.createdAt,
      });
    });

    return boardData;
  }

  // 统计我的任务
  async getMyStats(userId: string) {
    const [todoCount, inProgressCount, reviewCount, doneCount, overdueCount] = await Promise.all([
      prisma.task.count({
        where: {
          OR: [{ assigneeId: userId }, { creatorId: userId }],
          status: 'TODO',
        },
      }),
      prisma.task.count({
        where: {
          OR: [{ assigneeId: userId }, { creatorId: userId }],
          status: 'IN_PROGRESS',
        },
      }),
      prisma.task.count({
        where: {
          OR: [{ assigneeId: userId }, { creatorId: userId }],
          status: 'REVIEW',
        },
      }),
      prisma.task.count({
        where: {
          OR: [{ assigneeId: userId }, { creatorId: userId }],
          status: 'DONE',
        },
      }),
      prisma.task.count({
        where: {
          OR: [{ assigneeId: userId }, { creatorId: userId }],
          status: { not: 'DONE' },
          dueDate: { lt: new Date() },
        },
      }),
    ]);

    return {
      todo: todoCount,
      inProgress: inProgressCount,
      review: reviewCount,
      done: doneCount,
      overdue: overdueCount,
      total: todoCount + inProgressCount + reviewCount + doneCount,
    };
  }
}
