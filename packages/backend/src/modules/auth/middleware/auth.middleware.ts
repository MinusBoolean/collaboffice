import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../config/index.js';
import { TokenPayload } from '../services/auth.service.js';

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    // 从 Header 获取 Token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: { message: '未授权访问' },
      });
    }

    const token = authHeader.substring(7);

    // 验证 Token
    const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    req.user = payload;

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        error: { message: '令牌已过期' },
      });
    }

    return res.status(401).json({
      error: { message: '无效的令牌' },
    });
  }
};

export const authorizeMiddleware = (...permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: { message: '未授权访问' },
      });
    }

    // TODO: 实现基于角色的权限检查
    // 暂时只验证是否已登录
    next();
  };
};
