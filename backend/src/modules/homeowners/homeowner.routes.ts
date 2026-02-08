import { Router } from 'express';
import HomeownerController from './homeowner.controller.js';
import { authenticateToken, authorize } from '../../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', authorize('HOA_PRESIDENT', 'HOA_SECRETARY', 'SUBDIVISION_ADMIN'), HomeownerController.create);
router.get('/', HomeownerController.list);
router.get('/:id', HomeownerController.get);
router.patch('/:id', authorize('HOA_PRESIDENT', 'HOA_SECRETARY', 'SUBDIVISION_ADMIN'), HomeownerController.update);
router.delete('/:id', authorize('HOA_PRESIDENT', 'SUBDIVISION_ADMIN'), HomeownerController.delete);

export default router;
