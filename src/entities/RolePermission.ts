
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

@Entity('role_permissions')
@Index(['role', 'permission'], { unique: true })
export class RolePermission {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        type: 'enum',
        enum: ['admin', 'user'],
    })
    role!: 'admin' | 'user';

    @Column({
        type: 'varchar',
        length: 100,
    })
    permission!: string;

    @Column({
        type: 'boolean',
        default: false,
    })
    enabled!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
