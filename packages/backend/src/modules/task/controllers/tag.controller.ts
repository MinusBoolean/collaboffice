import { Request, Response } from 'express';
import { TagService } from '../services/tag.service.js';

export class TagController {
  private tagService: TagService;

  constructor() {
    this.tagService = new TagService();
  }

  async findAll(req: Request, res: Response) {
    try {
      const tags = await this.tagService.findAll();
      res.json({ data: tags });
    } catch (error: any) {
      res.status(500).json({ error: { message: error.message } });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const tag = await this.tagService.findById(req.params.id);
      res.json({ data: tag });
    } catch (error: any) {
      res.status(404).json({ error: { message: error.message } });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { name, color } = req.body;

      if (!name) {
        return res.status(400).json({
          error: { message: '标签名必填' },
        });
      }

      const tag = await this.tagService.create({ name, color });
      res.status(201).json({ data: tag });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const tag = await this.tagService.update(req.params.id, req.body);
      res.json({ data: tag });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.tagService.delete(req.params.id);
      res.json({ data: { message: '标签已删除' } });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  }
}
