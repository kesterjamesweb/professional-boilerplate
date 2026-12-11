
import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { requireAdmin, requirePermission } from '../middleware/roles';

import {
    createUserSchema,
    updateUserSchema,
    updateUserRoleSchema,
    idParamSchema,
    paginationQuerySchema
} from '../dto/user.dto';

import { asyncHandler } from '../utils/asyncHandler';

export const userRoutes = Router();

// GET ROLE COUNTS - Admin only
userRoutes.get(
    '/role-counts',
    authenticate,
    requireAdmin,
    asyncHandler(UserController.getRoleCounts)
);

// GET ALL USERS
userRoutes.get(
    '/',
    authenticate,
    requireAdmin,
    requirePermission('manage_users'),
    validate(paginationQuerySchema, 'query'),
    asyncHandler(UserController.getAll)
);

// GET USER BY ID
userRoutes.get(
    '/:id',
    authenticate,
    requireAdmin,
    requirePermission('manage_users'),
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.getById)
);

// CREATE USER
userRoutes.post(
    '/',
    authenticate,
    requireAdmin,
    requirePermission('manage_users'),
    validate(createUserSchema),
    asyncHandler(UserController.create)
);

// UPDATE USER ROLE
userRoutes.patch(
    '/:id/role',
    authenticate,
    requireAdmin,
    requirePermission('manage_roles'),
    validate(idParamSchema, 'params'),
    validate(updateUserRoleSchema),
    asyncHandler(UserController.updateRole)
);

// UPDATE USER
userRoutes.put(
    '/:id',
    authenticate,
    requireAdmin,
    requirePermission('manage_users'),
    validate(idParamSchema, 'params'),
    validate(updateUserSchema),
    asyncHandler(UserController.update)
);

// DELETE USER
userRoutes.delete(
    '/:id',
    authenticate,
    requireAdmin,
    requirePermission('manage_users'),
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.delete)
);
