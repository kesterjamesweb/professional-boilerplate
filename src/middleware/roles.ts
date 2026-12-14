import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/data-source';
import { RolePermission } from '../entities/RolePermission';

type AppRole = 'admin' | 'user';

function getNormalizedRole(user: Request['user'] | Record<string, any> | undefined): AppRole | '' {
    if (!user) return '';
    const rawRole = typeof user.role === 'string' ? user.role : user.role?.name;
    if (typeof rawRole !== 'string') return '';

    const normalized = rawRole.trim().toLowerCase();
    if (normalized === 'admin' || normalized === 'administrator') {
        return 'admin';
    }
    if (normalized === 'user') {
        return 'user';
    }
    return '';
}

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

    const normalizedRole = getNormalizedRole(req.user);

    if (normalizedRole !== 'admin') {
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

            const normalizedRole = getNormalizedRole(req.user);

            if (!normalizedRole) {
                res.status(403).json({
                    success: false,
                    error: {
                        code: 'FORBIDDEN',
                        message: 'You do not have permission to perform this action.'
                    }
                });
                return;
            }

            if (normalizedRole === 'admin') {
                next();
                return;
            }

            const permissionRepository =
                AppDataSource.getRepository(RolePermission);

            const savedPermission = await permissionRepository.findOne({
                where: {
                    role: normalizedRole,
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