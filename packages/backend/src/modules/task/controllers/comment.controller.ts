import { Request, Response } from 'express';
import { CommentService } from '../services/comment.service.js';

export class CommentController {
  private commentService: CommentService;

  constructor() {
    this.commentService = new CommentService();
  }

  async findByTaskId(req: Request, res: Response) {
    try {
      const comments = await this.commentService.findByTaskId(req.params.taskId);
      res.json({ data: comments });
    } catch (error: any) {
      res.status(500).json({ error: { message: error.message } });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { taskId, content, parentId } = req.body;

      if (!content || !taskId) {
        return res.status(400).json({
          error: { message: '评论内容和任务 ID 必填' },
        });
      }

      const comment = await this.commentService.create({
        taskId,
        userId: currentUserId,
        content,
        parentId,
      });

      res.status(201).json({ data: comment });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const comment = await this.commentService.update(req.params.commentId, currentUserId, req.body);
      res.json({ data: comment });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      await this.commentService.delete(req.params.commentId, currentUserId);
      res.json({ data: { message: '评论已删除' } });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }
}
