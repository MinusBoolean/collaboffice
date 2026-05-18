import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async register(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName } = req.body;

      // 参数验证
      if (!email || !password) {
        return res.status(400).json({
          error: { message: '邮箱和密码必填' },
        });
      }

      // 密码强度验证
      if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
        return res.status(400).json({
          error: { message: '密码至少 8 位，包含大写字母和数字' },
        });
      }

      const user = await this.authService.register({
        email,
        password,
        firstName,
        lastName,
      });

      res.status(201).json({
        data: {
          user,
          message: '注册成功，请检查邮箱验证邮件',
        },
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: { message: '邮箱和密码必填' },
        });
      }

      const result = await this.authService.login({ email, password });

      res.json({
        data: result,
      });
    } catch (error: any) {
      res.status(401).json({
        error: { message: error.message },
      });
    }
  }

  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: { message: '刷新令牌必填' },
        });
      }

      const result = await this.authService.refreshToken(refreshToken);

      res.json({
        data: result,
      });
    } catch (error: any) {
      res.status(401).json({
        error: { message: error.message },
      });
    }
  }

  async verifyEmail(req: Request, res: Response) {
    try {
      const { code, email } = req.body;

      if (!code || !email) {
        return res.status(400).json({
          error: { message: '验证代码和邮箱必填' },
        });
      }

      const result = await this.authService.verifyEmail(code, email);

      res.json({
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        error: { message: error.message },
      });
    }
  }

  async logout(req: Request, res: Response) {
    // TODO: 可以将 refresh token 加入黑名单
    res.json({
      data: { message: '登出成功' },
    });
  }
}
