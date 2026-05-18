import { Request, Response } from 'express';
import { RoleService } from '../services/role.service.js';

export class RoleController {
  private roleService: RoleService;

  constructor() {
    this.roleService = new RoleService();
  }

  async findAll(req: Request, res: Response) {
    try {
      const roles = await this.roleService.findAll();
      res.json({
        data: roles,
      });
    } catch (error: any) {
      res.status(500).json({
        error: { message: error.message },
      });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const role = await this.roleService.findById(req.params.id);
      res.json({
        data: role,
      });
    } catch (error: any) {
      res.status(404).json({
        error: { message: error.message },
      });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { name, description, permissions } = req.body;

      if (!name) {
        return res.status(400).json({
          error: { message: '角色名必填' },
        });
      }

      const role = await this.roleService.create({ name, description, permissions });
      res.status(201).json({
        data: role,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const role = await this.roleService.update(req.params.id, req.body);
      res.json({
        data: role,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.roleService.delete(req.params.id);
      res.json({
        data: { message: '角色已删除' },
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async getPermissions(req: Request, res: Response) {
    try {
      const permissions = await this.roleService.getAvailablePermissions();
      res.json({
        data: permissions,
      });
    } catch (error: any) {
      res.status(500).json({
        error: { message: error.message },
      });
    }
  }
}
