import { Router } from 'express';
import { RoleController } from '../controllers/role.controller.js';
import { authMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const roleController = new RoleController();

router.use(authMiddleware);

router.get('/', roleController.findAll);
router.get('/permissions', roleController.getPermissions);
router.get('/:id', roleController.findById);
router.post('/', roleController.create);
router.put('/:id', roleController.update);
router.delete('/:id', roleController.delete);

export default router;
