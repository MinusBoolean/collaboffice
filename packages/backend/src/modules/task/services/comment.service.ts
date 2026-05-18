import { prisma } from '../../../common/db.js';

export interface CreateCommentInput {
  taskId: string;
  userId: string;
  content: string;
  parentId?: string;
}

export interface UpdateCommentInput {
  content: string;
}

export class CommentService {
  async findByTaskId(taskId: string) {
    const comments = await prisma.taskComment.findMany({
      where: { taskId },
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
        replies: {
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
      },
      orderBy: { createdAt: 'asc' },
    });

    // 只返回顶级评论（parentId 为 null）
    return comments
      .filter((c) => !c.parentId)
      .map((comment) => ({
        id: comment.id,
        content: comment.content,
        user: comment.user,
        parentId: comment.parentId,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        replies: comment.replies.map((reply) => ({
          id: reply.id,
          content: reply.content,
          user: reply.user,
          parentId: reply.parentId,
          createdAt: reply.createdAt,
          updatedAt: reply.updatedAt,
        })),
      }));
  }

  async create(input: CreateCommentInput) {
    const { taskId, userId, content, parentId } = input;

    // 检查任务是否存在
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new Error('任务不存在');
    }

    const comment = await prisma.taskComment.create({
      data: {
        taskId,
        userId,
        content,
        parentId,
      },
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
    });

    return {
      id: comment.id,
      content: comment.content,
      user: comment.user,
      parentId: comment.parentId,
      createdAt: comment.createdAt,
    };
  }

  async update(commentId: string, userId: string, input: UpdateCommentInput) {
    const existing = await prisma.taskComment.findUnique({
      where: { id: commentId },
    });

    if (!existing) {
      throw new Error('评论不存在');
    }

    // 只能修改自己的评论
    if (existing.userId !== userId) {
      throw new Error('无权限修改该评论');
    }

    const comment = await prisma.taskComment.update({
      where: { id: commentId },
      data: input,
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
    });

    return {
      id: comment.id,
      content: comment.content,
      user: comment.user,
      updatedAt: comment.updatedAt,
    };
  }

  async delete(commentId: string, userId: string) {
    const existing = await prisma.taskComment.findUnique({
      where: { id: commentId },
    });

    if (!existing) {
      throw new Error('评论不存在');
    }

    // 只能删除自己的评论
    if (existing.userId !== userId) {
      throw new Error('无权限删除该评论');
    }

    await prisma.taskComment.delete({
      where: { id: commentId },
    });

    return { success: true };
  }
}
