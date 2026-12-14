import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Allow all authenticated users (both 'user' and 'admin') to access tasks
router.use(authenticate);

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