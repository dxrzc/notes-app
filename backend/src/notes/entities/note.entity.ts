import { Exclude } from 'class-transformer';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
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
    @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ApiProperty({ example: 'My Note' })
    @Column({ type: 'text' })
    title!: string;

    @ApiProperty({ example: 'Note content here' })
    @Column({ type: 'text' })
    content!: string;

    @ApiProperty({ example: false })
    @Column({ type: 'boolean', default: false, name: 'is_archived' })
    isArchived!: boolean;

    @ApiProperty({ example: '2026-04-11T00:00:00.000Z' })
    @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
    createdAt!: Date;

    @ApiHideProperty()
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
