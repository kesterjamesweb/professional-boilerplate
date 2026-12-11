
import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Task } from '../entities/Task';
import { AIService } from '../services/aiService';

const taskRepository = () => AppDataSource.getRepository(Task);

export class TaskController {

    // GET: List active tasks
    static async list(req: Request, res: Response): Promise<void> {
        const { status, priority, search } = req.query;

        const query = taskRepository()
            .createQueryBuilder('task')
            .leftJoinAndSelect('task.assignee', 'assignee')
            .where('task.isActive = :isActive', { isActive: true });

        if (status === 'pending' || status === 'done') {
            query.andWhere('task.status = :status', { status });
        }

        if (
            priority === 'low' ||
            priority === 'medium' ||
            priority === 'high'
        ) {
            query.andWhere('task.priority = :priority', { priority });
        }

        if (typeof search === 'string' && search.trim()) {
            query.andWhere(
                '(task.title LIKE :search OR task.description LIKE :search)',
                { search: `%${search.trim()}%` }
            );
        }

        query.orderBy('task.createdAt', 'DESC');

        const tasks = await query.getMany();

        res.status(200).json({
            success: true,
            data: tasks
        });
    }

    // POST: Generate AI task summary
    static async summarize(req: Request, res: Response): Promise<void> {
        const tasks = await taskRepository()
            .createQueryBuilder('task')
            .where('task.isActive = :isActive', { isActive: true })
            .orderBy('task.createdAt', 'DESC')
            .getMany();

        if (tasks.length === 0) {
            res.status(200).json({
                success: true,
                message: 'No active tasks available to summarize.',
                data: {
                    summary: 'There are currently no active tasks. Create some tasks to get an AI summary.'
                }
            });
            return;
        }

        const taskData = tasks.map(task => ({
            title: task.title,
            description: task.description,
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate
        }));

        const summary = await AIService.summarizeTasks(taskData);

        res.status(200).json({
            success: true,
            message: 'AI task summary generated successfully',
            data: {
                summary,
                totalTasks: tasks.length
            }
        });
    }

    // POST: Create task
    static async create(req: Request, res: Response): Promise<void> {
        const {
            title,
            description,
            priority,
            dueDate,
            assigneeId
        } = req.body;

        if (typeof title !== 'string' || !title.trim()) {
            res.status(400).json({
                success: false,
                message: 'Task title is required'
            });
            return;
        }

        const taskPriority = priority || 'medium';

        if (!['low', 'medium', 'high'].includes(taskPriority)) {
            res.status(400).json({
                success: false,
                message: 'Invalid task priority'
            });
            return;
        }

        const task = taskRepository().create({
            title: title.trim(),
            description: description || null,
            priority: taskPriority,
            status: 'pending',
            dueDate: dueDate || null,
            assignee: assigneeId
                ? { id: Number(assigneeId) }
                : null
        });

        const savedTask = await taskRepository().save(task);

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: savedTask
        });
    }

    // PUT: Update task
    static async update(req: Request, res: Response): Promise<void> {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
            return;
        }

        const task = await taskRepository().findOne({
            where: { id, isActive: true }
        });

        if (!task) {
            res.status(404).json({
                success: false,
                message: 'Task not found'
            });
            return;
        }

        const { title, description, priority, status, dueDate, assigneeId } =
            req.body;

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                res.status(400).json({
                    success: false,
                    message: 'Task title cannot be empty'
                });
                return;
            }
            task.title = title.trim();
        }

        if (description !== undefined) {
            task.description = description;
        }

        if (priority !== undefined) {
            if (!['low', 'medium', 'high'].includes(priority)) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid task priority'
                });
                return;
            }
            task.priority = priority;
        }

        if (status !== undefined) {
            if (!['pending', 'done'].includes(status)) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid task status'
                });
                return;
            }
            task.status = status;
        }

        if (dueDate !== undefined) {
            task.dueDate = dueDate || null;
        }

        if (assigneeId !== undefined) {
            task.assignee = assigneeId
                ? { id: Number(assigneeId) } as any
                : null;
        }

        const updatedTask = await taskRepository().save(task);

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: updatedTask
        });
    }

    // DELETE: Disable task
    static async remove(req: Request, res: Response): Promise<void> {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
            return;
        }

        const task = await taskRepository().findOne({
            where: { id, isActive: true }
        });

        if (!task) {
            res.status(404).json({
                success: false,
                message: 'Task not found'
            });
            return;
        }

        task.isActive = false;

        await taskRepository().save(task);

        res.status(200).json({
            success: true,
            message: 'Task disabled successfully'
        });
    }
}
