
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';

import { User } from './User';

@Entity('tasks')
export class Task {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 255 })
    title!: string;

    @Column({ type: 'text', nullable: true })
    description!: string | null;

    @Column({
        type: 'enum',
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    })
    priority!: 'low' | 'medium' | 'high';

    @Column({
        type: 'enum',
        enum: ['pending', 'done'],
        default: 'pending'
    })
    status!: 'pending' | 'done';

    @Column({ type: 'date', nullable: true })
    dueDate!: Date | null;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
    assignee!: User | null;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
