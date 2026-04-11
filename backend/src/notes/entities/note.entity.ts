import { Exclude } from 'class-transformer';
import { CategoryEntity } from 'src/categories/entities/category.entity';
import { UserEntity } from 'src/users/entities/user.entity';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('notes')
export class NoteEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'text' })
    title!: string;

    @Column({ type: 'text' })
    content!: string;

    @Column({ type: 'boolean', default: false, name: 'is_archived' })
    isArchived!: boolean;

    @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
    createdAt!: Date;

    @Exclude()
    @Column({ type: 'uuid', name: 'created_by' })
    createdBy!: string;

    @ManyToOne(() => UserEntity, (user) => user.notes, {})
    @JoinColumn({ name: 'created_by' })
    user!: UserEntity;

    @ManyToMany(() => CategoryEntity)
    @JoinTable({
        name: 'note_categories',
        joinColumn: { name: 'note_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
    })
    categories!: CategoryEntity[];
}
