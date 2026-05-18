import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';

const router = Router();
const authController = new AuthController();

// 注册
router.post('/register', authController.register);

// 登录
router.post('/login', authController.login);

// 刷新 Token
router.post('/refresh', authController.refreshToken);

// 邮箱验证
router.post('/verify-email', authController.verifyEmail);

// 登出
router.post('/logout', authController.logout);

export default router;
