
import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/data-source';
import { RolePermission } from '../entities/RolePermission';

export const requireAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (!req.user) {
        res.status(401).json({
            success: false,
            error: {
                code: 'UNAUTHORIZED',
                message: 'Authentication required'
            }
        });
        return;
    }

    if (req.user.role !== 'admin') {
        res.status(403).json({
            success: false,
            error: {
                code: 'FORBIDDEN',
                message: 'Admin access required'
            }
        });
        return;
    }

    next();
};

// Check whether the authenticated user's role has a permission
export const requirePermission = (permission: string) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    error: {
                        code: 'UNAUTHORIZED',
                        message: 'Authentication required'
                    }
                });
                return;
            }

            const permissionRepository =
                AppDataSource.getRepository(RolePermission);

            const savedPermission = await permissionRepository.findOne({
                where: {
                    role: req.user.role,
                    permission,
                },
            });

            if (!savedPermission || !savedPermission.enabled) {
                res.status(403).json({
                    success: false,
                    error: {
                        code: 'FORBIDDEN',
                        message: 'You do not have permission to perform this action.'
                    }
                });
                return;
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};
