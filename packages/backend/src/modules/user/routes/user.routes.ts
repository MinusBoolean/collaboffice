import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';
import { authMiddleware, authorizeMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const userController = new UserController();

// 所有用户相关接口都需要认证
router.use(authMiddleware);

// 获取用户列表
router.get('/', userController.findAll);

// 获取用户详情
router.get('/:id', userController.findById);

// 创建用户
router.post('/', userController.create);

// 更新用户
router.put('/:id', userController.update);

// 删除用户
router.delete('/:id', userController.delete);

export default router;
