import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../config/index.js';
import { prisma } from '../../common/db.js';

export interface RegisterInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  roles: string[];
}

export class AuthService {
  async register(input: RegisterInput) {
    const { email, password, firstName, lastName } = input;

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('邮箱已被注册');
    }

    // 密码加密
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        email,
        password: passwordHash,
        firstName,
        lastName,
        status: 'PENDING',
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        status: true,
        createdAt: true,
      },
    });

    // TODO: 发送邮箱验证邮件

    return user;
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    if (user.status !== 'ACTIVE') {
      throw new Error('账户未激活或已停用');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error('密码错误');
    }

    // 生成 JWT Token
    const roles = user.roles.map(ur => ur.role.name);
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      roles,
    };

    const accessToken = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });

    const refreshToken = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtRefreshExpiresIn || '7d',
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        roles,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, config.jwtSecret) as TokenPayload;

      // 验证用户是否仍然存在且活跃
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
      });

      if (!user || user.status !== 'ACTIVE') {
        throw new Error('用户不存在或已停用');
      }

      // 生成新的 Access Token
      const newAccessToken = jwt.sign(
        {
          userId: payload.userId,
          email: payload.email,
          roles: payload.roles,
        },
        config.jwtSecret,
        {
          expiresIn: config.jwtExpiresIn,
        }
      );

      return { accessToken: newAccessToken };
    } catch (error) {
      throw new Error('无效的刷新令牌');
    }
  }

  async verifyEmail(code: string, email: string) {
    const verification = await prisma.emailVerification.findFirst({
      where: {
        code,
        email,
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!verification) {
      throw new Error('验证链接已过期或无效');
    }

    // 激活用户
    await prisma.user.update({
      where: { email },
      data: { status: 'ACTIVE' },
    });

    // 标记验证记录为已使用
    await prisma.emailVerification.update({
      where: { id: verification.id },
      data: { used: true },
    });

    return { success: true };
  }
}
