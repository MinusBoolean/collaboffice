import { Request, Response } from 'express';
import { TaskService } from '../services/task.service.js';

export class TaskController {
  private taskService: TaskService;

  constructor() {
    this.taskService = new TaskService();
  }

  async findAll(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const {
        page,
        pageSize,
        status,
        priority,
        assigneeId,
        creatorId,
        search,
        tagId,
        dueDateFrom,
        dueDateTo,
      } = req.query;

      const result = await this.taskService.findAll(
        {
          page: page ? parseInt(page as string, 10) : 1,
          pageSize: pageSize ? parseInt(pageSize as string, 10) : 10,
          status: status as string,
          priority: priority as string,
          assigneeId: assigneeId as string,
          creatorId: creatorId as string,
          search: search as string,
          tagId: tagId as string,
          dueDateFrom: dueDateFrom as string,
          dueDateTo: dueDateTo as string,
        },
        currentUserId
      );

      res.json({ data: result });
    } catch (error: any) {
      res.status(500).json({ error: { message: error.message } });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const task = await this.taskService.findById(req.params.id);
      res.json({ data: task });
    } catch (error: any) {
      res.status(404).json({ error: { message: error.message } });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { title, description, status, priority, dueDate, assigneeId, tagIds } = req.body;

      if (!title) {
        return res.status(400).json({
          error: { message: '任务标题必填' },
        });
      }

      const task = await this.taskService.create(
        { title, description, status, priority, dueDate, assigneeId, tagIds },
        currentUserId
      );

      res.status(201).json({ data: task });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const task = await this.taskService.update(req.params.id, req.body, currentUserId);
      res.json({ data: task });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async assign(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { assigneeId } = req.body;

      if (!assigneeId) {
        return res.status(400).json({
          error: { message: '负责人必填' },
        });
      }

      const task = await this.taskService.assign(req.params.id, assigneeId, currentUserId);
      res.json({ data: task });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async updateStatus(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { status, comment } = req.body;

      if (!status) {
        return res.status(400).json({
          error: { message: '状态必填' },
        });
      }

      const task = await this.taskService.updateStatus(req.params.id, status, currentUserId, comment);
      res.json({ data: task });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.taskService.delete(req.params.id);
      res.json({ data: { message: '任务已删除' } });
    } catch (error: any) {
      res.status(404).json({ error: { message: error.message } });
    }
  }

  async getBoard(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const boardData = await this.taskService.getBoardData(currentUserId);
      res.json({ data: boardData });
    } catch (error: any) {
      res.status(500).json({ error: { message: error.message } });
    }
  }

  async getMyStats(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const stats = await this.taskService.getMyStats(currentUserId);
      res.json({ data: stats });
    } catch (error: any) {
      res.status(500).json({ error: { message: error.message } });
    }
  }
}
