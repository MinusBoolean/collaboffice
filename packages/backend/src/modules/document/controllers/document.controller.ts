import { Request, Response } from 'express';
import { DocumentService } from '../services/document.service.js';

export class DocumentController {
  private documentService: DocumentService;

  constructor() {
    this.documentService = new DocumentService();
  }

  async findAll(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { page, pageSize, search, categoryId, status, creatorId } = req.query;

      const result = await this.documentService.findAll(
        {
          page: page ? parseInt(page as string, 10) : 1,
          pageSize: pageSize ? parseInt(pageSize as string, 10) : 20,
          search: search as string,
          categoryId: categoryId as string,
          status: status as string,
          creatorId: creatorId as string,
        },
        currentUserId
      );

      res.json({ data: result });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const document = await this.documentService.findById(req.params.id, currentUserId);
      res.json({ data: document });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async getTree(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { categoryId } = req.query;
      const tree = await this.documentService.getTree(currentUserId, categoryId as string);
      res.json({ data: tree });
    } catch (error: any) {
      res.status(500).json({ error: { message: error.message } });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { title, content, parentId, categoryId } = req.body;

      if (!title) {
        return res.status(400).json({
          error: { message: '文档标题必填' },
        });
      }

      const document = await this.documentService.create(
        { title, content, parentId, categoryId },
        currentUserId
      );

      res.status(201).json({ data: document });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const document = await this.documentService.update(req.params.id, req.body, currentUserId);
      res.json({ data: document });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      await this.documentService.delete(req.params.id, currentUserId);
      res.json({ data: { message: '文档已删除' } });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async getVersion(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { version } = req.query;
      const versionData = await this.documentService.getVersion(
        req.params.id,
        parseInt(version as string, 10),
        currentUserId
      );
      res.json({ data: versionData });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async rollbackToVersion(req: Request, res: Response) {
    try {
      const currentUserId = req.user?.userId;
      const { versionId } = req.body;

      if (!versionId) {
        return res.status(400).json({
          error: { message: '版本 ID 必填' },
        });
      }

      await this.documentService.rollbackToVersion(req.params.id, versionId, currentUserId);
      res.json({ data: { message: '已回滚到指定版本' } });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }
}
