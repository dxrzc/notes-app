import { Exclude } from 'class-transformer';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { CategoryEntity } from 'src/categories/entities/category.entity';
import { NoteEntity } from 'src/notes/entities/note.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class UserEntity {
    @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ApiProperty({ example: 'john_doe' })
    @Column({ type: 'text' })
    username!: string;

    @ApiHideProperty()
    @Exclude()
    @Column({ type: 'text' })
    password!: string;

    @OneToMany(() => NoteEntity, (note) => note.user)
    notes!: NoteEntity[];

    @OneToMany(() => CategoryEntity, (category) => category.user)
    categories!: CategoryEntity[];
}
