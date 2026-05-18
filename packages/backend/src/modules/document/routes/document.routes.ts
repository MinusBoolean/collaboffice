import { Router } from 'express';
import { DocumentController } from '../controllers/document.controller.js';
import { authMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const documentController = new DocumentController();

router.use(authMiddleware);

// 获取文档树
router.get('/tree', documentController.getTree);

// 获取文档列表
router.get('/', documentController.findAll);

// 获取文档详情
router.get('/:id', documentController.findById);

// 获取版本历史
router.get('/:id/versions', documentController.getVersion);

// 回滚到指定版本
router.post('/:id/versions/rollback', documentController.rollbackToVersion);

// 创建文档
router.post('/', documentController.create);

// 更新文档
router.put('/:id', documentController.update);

// 删除文档
router.delete('/:id', documentController.delete);

export default router;
