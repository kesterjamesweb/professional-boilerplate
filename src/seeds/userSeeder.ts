
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import bcrypt from 'bcrypt';
import { createLogger } from '../utils/logger';

const logger = createLogger('Seeder');

export const seedUsers = async (): Promise<void> => {
    const userRepository = AppDataSource.getRepository(User);

    const users = [
        {
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'Admin123!',
            role: 'admin' as const,
            isActive: true,
            isVerified: true,
        },
        {
            name: 'Test User',
            email: 'test@example.com',
            password: 'Test123!',
            role: 'user' as const,
            isActive: true,
            isVerified: true,
        },
    ];

    for (const userData of users) {
        const existing = await userRepository.findOne({
            where: { email: userData.email },
        });

        if (!existing) {
            const hashedPassword = await bcrypt.hash(
                userData.password,
                10
            );

            const newUser = userRepository.create({
                ...userData,
                password: hashedPassword,
            });

            await userRepository.save(newUser);

            logger.info(`Seeded user: ${userData.email}`);
        } else {
            existing.role = userData.role;
            existing.isActive = true;
            existing.isVerified = true;

            await userRepository.save(existing);

            logger.info(`Updated existing user: ${userData.email}`);
        }
    }

    // Make the existing account an admin.
    const myAccount = await userRepository.findOne({
        where: {
            email: 'kesterjamestalisic17@gmail.com',
        },
    });

    if (!myAccount) {
        throw new Error('Your account was not found in the database.');
    }

    myAccount.role = 'admin';
    myAccount.isActive = true;

    await userRepository.save(myAccount);

    logger.info('Your account is now an admin.');
};
