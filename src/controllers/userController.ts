
import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import {
    sendSuccess,
    sendCreated,
    sendNoContent,
    sendPaginated,
    createPaginationMeta
} from '../utils/response';
import { createLogger } from '../utils/logger';

const logger = createLogger('UserController');

export class UserController {

    // Get actual user counts grouped by role
    static async getRoleCounts(req: Request, res: Response) {
        const counts = await UserService.getRoleCounts();

        logger.info('Role counts retrieved', counts);

        sendSuccess(res, {
            roles: [
                {
                    id: 'admin',
                    name: 'Administrator',
                    users: counts.admin
                },
                {
                    id: 'user',
                    name: 'Regular User',
                    users: counts.user
                }
            ],
            totalUsers: counts.admin + counts.user
        });
    }

    // Get all users
    static async getAll(req: Request, res: Response) {
        const {
            page = 1,
            limit = 10,
            sort = 'createdAt',
            order = 'DESC'
        } = req.query;

        const [users, total] = await UserService.findAll({
            page: Number(page),
            limit: Number(limit),
            sort: sort as string,
            order: order as 'ASC' | 'DESC',
        });

        const meta = createPaginationMeta(
            total,
            Number(page),
            Number(limit)
        );

        logger.info('Users retrieved', {
            count: total,
            page,
            limit
        });

        sendPaginated(res, users, meta);
    }

    // Get user by ID
    static async getById(req: Request, res: Response) {
        const id = Number(req.params.id);

        const user = await UserService.findById(id);

        logger.info('User retrieved', {
            userId: id
        });

        sendSuccess(res, user);
    }

    // Create user
    static async create(req: Request, res: Response) {
        const user = await UserService.create(req.body);

        logger.info('User created', {
            userId: user.id,
            email: user.email
        });

        sendCreated(
            res,
            user,
            'User created successfully'
        );
    }

    // Update user information
    static async update(req: Request, res: Response) {
        const id = Number(req.params.id);

        const user = await UserService.update(id, req.body);

        logger.info('User updated', {
            userId: id
        });

        sendSuccess(
            res,
            user,
            'User updated successfully'
        );
    }

    // Change user role
    static async updateRole(req: Request, res: Response) {
        const id = Number(req.params.id);

        const { role } = req.body as {
            role: 'admin' | 'user';
        };

        const user = await UserService.updateRole(id, role);

        logger.info('User role updated', {
            userId: id,
            role
        });

        sendSuccess(
            res,
            user,
            'User role updated successfully'
        );
    }

    // Delete user
    static async delete(req: Request, res: Response) {
        const id = Number(req.params.id);

        await UserService.delete(id);

        logger.info('User deleted', {
            userId: id
        });

        sendNoContent(res);
    }
}
