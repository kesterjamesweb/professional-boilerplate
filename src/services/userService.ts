
import { FindOptionsOrder } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { NotFoundError, ConflictError } from '../utils/errors';
import bcrypt from 'bcrypt';

const userRepository = AppDataSource.getRepository(User);

type SortableUserField = keyof Pick<
    User,
    | 'id'
    | 'name'
    | 'email'
    | 'role'
    | 'isActive'
    | 'age'
    | 'createdAt'
    | 'updatedAt'
>;

const ALLOWED_SORT_FIELDS: SortableUserField[] = [
    'id',
    'name',
    'email',
    'role',
    'isActive',
    'age',
    'createdAt',
    'updatedAt',
];

interface FindAllOptions {
    page: number;
    limit: number;
    sort: string;
    order: 'ASC' | 'DESC';
}

const USER_SAFE_SELECT = {
    id: true,
    name: true,
    email: true,
    role: true,
    isActive: true,
    age: true,
    createdAt: true,
    updatedAt: true,
} as const;

export class UserService {

    // Get all users
    static async findAll(
        options: FindAllOptions
    ): Promise<[User[], number]> {
        const { page, limit, sort, order } = options;
        const skip = (page - 1) * limit;

        const sortField: SortableUserField =
            ALLOWED_SORT_FIELDS.includes(sort as SortableUserField)
                ? (sort as SortableUserField)
                : 'id';

        const orderBy: FindOptionsOrder<User> = {
            [sortField]: order,
        };

        return userRepository.findAndCount({
            select: USER_SAFE_SELECT,
            order: orderBy,
            skip,
            take: limit,
        });
    }

    // Get actual user counts grouped by role
    static async getRoleCounts(): Promise<{
        admin: number;
        user: number;
    }> {
        const counts = await userRepository
            .createQueryBuilder('user')
            .select('user.role', 'role')
            .addSelect('COUNT(user.id)', 'count')
            .groupBy('user.role')
            .getRawMany<{ role: string; count: string }>();

        const result: { admin: number; user: number } = {
            admin: 0,
            user: 0,
        };

        for (const item of counts) {
            if (item.role === 'admin' || item.role === 'user') {
                result[item.role] = Number(item.count);
            }
        }

        return result;
    }

    // Get user by ID
    static async findById(id: number): Promise<User> {
        const user = await userRepository.findOne({
            where: { id },
            select: USER_SAFE_SELECT,
        });

        if (!user) {
            throw new NotFoundError('User', String(id));
        }

        return user;
    }

    // Create user
    static async create(data: {
        name: string;
        email: string;
        password: string;
        age?: number;
    }): Promise<User> {
        const existing = await userRepository.findOne({
            where: { email: data.email },
        });

        if (existing) {
            throw new ConflictError(
                'A user with this email already exists'
            );
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const user = userRepository.create({
            ...data,
            password: hashedPassword,
        });

        const savedUser = await userRepository.save(user);

        delete (savedUser as Partial<User>).password;

        return savedUser;
    }

    // Update user information
    static async update(
        id: number,
        data: Partial<User>
    ): Promise<User> {
        const user = await userRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundError('User', String(id));
        }

        if (data.email && data.email !== user.email) {
            const existing = await userRepository.findOne({
                where: { email: data.email },
            });

            if (existing) {
                throw new ConflictError(
                    'A user with this email already exists'
                );
            }
        }

        Object.assign(user, data);

        return userRepository.save(user);
    }

    // Change user role
    static async updateRole(
        id: number,
        role: 'admin' | 'user'
    ): Promise<User> {
        const user = await userRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundError('User', String(id));
        }

        user.role = role;

        const updatedUser = await userRepository.save(user);

        return updatedUser;
    }

    // Delete user
    static async delete(id: number): Promise<void> {
        const user = await userRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundError('User', String(id));
        }

        await userRepository.remove(user);
    }
}
