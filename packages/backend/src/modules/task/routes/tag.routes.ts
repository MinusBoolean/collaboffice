import { Router } from 'express';
import { TagController } from '../controllers/tag.controller.js';
import { authMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const tagController = new TagController();

router.use(authMiddleware);

router.get('/', tagController.findAll);
router.get('/:id', tagController.findById);
router.post('/', tagController.create);
router.put('/:id', tagController.update);
router.delete('/:id', tagController.delete);

export default router;
