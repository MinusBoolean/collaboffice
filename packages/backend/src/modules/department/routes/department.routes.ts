import { Router } from 'express';
import { DepartmentController } from '../controllers/department.controller.js';
import { authMiddleware } from '../../auth/middleware/auth.middleware.js';

const router = Router();
const departmentController = new DepartmentController();

router.use(authMiddleware);

router.get('/tree', departmentController.findAllTree);
router.get('/all', departmentController.getAllDepartments);
router.get('/:id', departmentController.findById);
router.post('/', departmentController.create);
router.put('/:id', departmentController.update);
router.delete('/:id', departmentController.delete);

export default router;
