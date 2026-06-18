import { Router } from 'express';
import { tasksController } from '../controllers/tasks.controller';
import { asyncHandler } from '../middleware/asyncHandler';

/**
 * Routes for the Tasks resource, mounted at /api/tasks.
 */
const router = Router();

router.post('/', asyncHandler(tasksController.create));
router.get('/', asyncHandler(tasksController.list));
router.get('/:id', asyncHandler(tasksController.getById));
// PUT and PATCH share the same partial-update handler.
router.put('/:id', asyncHandler(tasksController.update));
router.patch('/:id', asyncHandler(tasksController.update));
router.delete('/:id', asyncHandler(tasksController.remove));

export default router;
