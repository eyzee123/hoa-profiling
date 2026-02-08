import { Router } from 'express';
import PropertyController from './property.controller.js';
import { authenticateToken, authorize } from '../../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', authorize('HOA_PRESIDENT', 'HOA_SECRETARY', 'SUBDIVISION_ADMIN'), PropertyController.create);
router.get('/', PropertyController.list);
router.get('/stats/overview', PropertyController.statistics);
router.get('/:id', PropertyController.get);
router.patch('/:id', authorize('HOA_PRESIDENT', 'HOA_SECRETARY', 'SUBDIVISION_ADMIN'), PropertyController.update);

export default router;
