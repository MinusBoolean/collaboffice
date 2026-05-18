import { Router } from 'express';
import { CommentController } from '../controllers/comment.controller.js';
import { authMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const commentController = new CommentController();

router.use(authMiddleware);

// 获取任务的评论列表
router.get('/tasks/:taskId/comments', commentController.findByTaskId);

// 创建评论
router.post('/tasks/:taskId/comments', commentController.create);

// 更新评论
router.put('/tasks/comments/:commentId', commentController.update);

// 删除评论
router.delete('/tasks/comments/:commentId', commentController.delete);

export default router;
