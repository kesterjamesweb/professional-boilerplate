
import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authenticate } from '../middleware/auth';
import { requireAdmin, requirePermission } from '../middleware/roles';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// All task routes require admin authentication
// and the manage_tasks permission.
router.use(
    authenticate,
    requireAdmin,
    requirePermission('manage_tasks')
);

// GET ALL TASKS
router.get('/', asyncHandler(TaskController.list));

// CREATE TASK
router.post('/', asyncHandler(TaskController.create));

// AI TASK SUMMARY
router.post('/summarize', asyncHandler(TaskController.summarize));

// UPDATE TASK
router.put('/:id', asyncHandler(TaskController.update));

// DELETE TASK
router.delete('/:id', asyncHandler(TaskController.remove));

export { router as taskRoutes };
