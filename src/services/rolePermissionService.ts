
import { AppDataSource } from '../config/data-source';
import { RolePermission } from '../entities/RolePermission';

const permissionRepository = AppDataSource.getRepository(RolePermission);

export class RolePermissionService {

    // Get all permissions grouped by role
    static async getAllPermissions() {
        return permissionRepository.find({
            order: {
                role: 'ASC',
                permission: 'ASC',
            },
        });
    }

    // Get permissions for one role
    static async getPermissionsByRole(
        role: 'admin' | 'user'
    ) {
        return permissionRepository.find({
            where: { role },
            order: {
                permission: 'ASC',
            },
        });
    }

    // Save or update a permission
    static async updatePermission(
        role: 'admin' | 'user',
        permission: string,
        enabled: boolean
    ) {
        let record = await permissionRepository.findOne({
            where: { role, permission },
        });

        if (!record) {
            record = permissionRepository.create({
                role,
                permission,
                enabled,
            });
        } else {
            record.enabled = enabled;
        }

        return permissionRepository.save(record);
    }
}
