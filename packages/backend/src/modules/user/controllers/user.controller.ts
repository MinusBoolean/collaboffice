import { Request, Response } from 'express';
import { UserService } from '../services/user.service.js';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async findAll(req: Request, res: Response) {
    try {
      const { page, pageSize, search, status, roleId, departmentId } = req.query;

      const result = await this.userService.findAll({
        page: page ? parseInt(page as string, 10) : 1,
        pageSize: pageSize ? parseInt(pageSize as string, 10) : 10,
        search: search as string,
        status: status as string,
        roleId: roleId as string,
        departmentId: departmentId as string,
      });

      res.json({
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        error: { message: error.message },
      });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const user = await this.userService.findById(req.params.id);
      res.json({
        data: user,
      });
    } catch (error: any) {
      res.status(404).json({
        error: { message: error.message },
      });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName, roleIds, departmentIds } = req.body;

      // 参数验证
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({
          error: { message: '邮箱、密码、名字和姓氏必填' },
        });
      }

      const user = await this.userService.create({
        email,
        password,
        firstName,
        lastName,
        roleIds,
        departmentIds,
      });

      res.status(201).json({
        data: user,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const user = await this.userService.update(req.params.id, req.body);
      res.json({
        data: user,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.userService.delete(req.params.id);
      res.json({
        data: { message: '用户已删除' },
      });
    } catch (error: any) {
      res.status(404).json({
        error: { message: error.message },
      });
    }
  }
}
