
import { Request, Response } from 'express';
import { RolePermissionService } from '../services/rolePermissionService';
import { sendSuccess } from '../utils/response';

export class RolePermissionController {

    // GET all role permissions
    static async getAllPermissions(req: Request, res: Response) {
        const permissions =
            await RolePermissionService.getAllPermissions();

        return sendSuccess(res, permissions);
    }

    // GET permissions for a specific role
    static async getPermissionsByRole(req: Request, res: Response) {
        const role = req.params.role;

        if (role !== 'admin' && role !== 'user') {
            return res.status(400).json({
                success: false,
                message: 'Invalid role.'
            });
        }

        const permissions =
            await RolePermissionService.getPermissionsByRole(role);

        return sendSuccess(res, permissions);
    }

    // UPDATE a role permission
    static async updatePermission(req: Request, res: Response) {
        const role = req.params.role;
        const { permission, enabled } = req.body;

        if (role !== 'admin' && role !== 'user') {
            return res.status(400).json({
                success: false,
                message: 'Invalid role.'
            });
        }

        if (
            typeof permission !== 'string' ||
            !permission.trim() ||
            typeof enabled !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid permission and enabled value are required.'
            });
        }

        const updated =
            await RolePermissionService.updatePermission(
                role,
                permission.trim(),
                enabled
            );

        return sendSuccess(res, updated);
    }
}
