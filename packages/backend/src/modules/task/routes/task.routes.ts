import { Router } from 'express';
import { TaskController } from '../controllers/task.controller.js';
import { authMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const taskController = new TaskController();

// 所有任务接口都需要认证
router.use(authMiddleware);

// 获取任务列表
router.get('/', taskController.findAll);

// 获取看板数据
router.get('/board', taskController.getBoard);

// 获取我的任务统计
router.get('/stats', taskController.getMyStats);

// 获取任务详情
router.get('/:id', taskController.findById);

// 创建任务
router.post('/', taskController.create);

// 更新任务
router.put('/:id', taskController.update);

// 分配任务
router.post('/:id/assign', taskController.assign);

// 更新任务状态
router.post('/:id/status', taskController.updateStatus);

// 删除任务
router.delete('/:id', taskController.delete);

export default router;
