import { Router } from 'express';
import UserController from './user.controller.js';
import { authenticateToken, authorize } from '../../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/', UserController.getUsers);
router.get('/:id', UserController.getUser);

export default router;
