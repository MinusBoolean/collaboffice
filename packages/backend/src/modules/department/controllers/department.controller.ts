import { Request, Response } from 'express';
import { DepartmentService } from '../services/department.service.js';

export class DepartmentController {
  private departmentService: DepartmentService;

  constructor() {
    this.departmentService = new DepartmentService();
  }

  async findAllTree(req: Request, res: Response) {
    try {
      const tree = await this.departmentService.findAllTree();
      res.json({
        data: tree,
      });
    } catch (error: any) {
      res.status(500).json({
        error: { message: error.message },
      });
    }
  }

  async getAllDepartments(req: Request, res: Response) {
    try {
      const departments = await this.departmentService.getAllDepartments();
      res.json({
        data: departments,
      });
    } catch (error: any) {
      res.status(500).json({
        error: { message: error.message },
      });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const department = await this.departmentService.findById(req.params.id);
      res.json({
        data: department,
      });
    } catch (error: any) {
      res.status(404).json({
        error: { message: error.message },
      });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { name, code, description, parentId, managerId, sortOrder } = req.body;

      if (!name || !code) {
        return res.status(400).json({
          error: { message: '部门名称和编码必填' },
        });
      }

      const department = await this.departmentService.create({
        name,
        code,
        description,
        parentId,
        managerId,
        sortOrder,
      });

      res.status(201).json({
        data: department,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const department = await this.departmentService.update(req.params.id, req.body);
      res.json({
        data: department,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.departmentService.delete(req.params.id);
      res.json({
        data: { message: '部门已删除' },
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }
}
