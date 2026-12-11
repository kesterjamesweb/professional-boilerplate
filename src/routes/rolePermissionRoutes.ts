
import { Router } from 'express';
import { RolePermissionController } from '../controllers/rolePermissionController';
import { authenticate } from '../middleware/auth';
import { requireAdmin, requirePermission } from '../middleware/roles';
import { asyncHandler } from '../utils/asyncHandler';

export const rolePermissionRoutes = Router();

// All routes require an authenticated administrator
// with the manage_roles permission.
rolePermissionRoutes.use(
    authenticate,
    requireAdmin,
    requirePermission('manage_roles')
);

// GET all permissions
rolePermissionRoutes.get(
    '/',
    asyncHandler(RolePermissionController.getAllPermissions)
);

// GET permissions for a specific role
rolePermissionRoutes.get(
    '/:role',
    asyncHandler(RolePermissionController.getPermissionsByRole)
);

// UPDATE a permission
rolePermissionRoutes.put(
    '/:role',
    asyncHandler(RolePermissionController.updatePermission)
);
