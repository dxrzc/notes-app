import { Exclude } from 'class-transformer';
import { CategoryEntity } from 'src/categories/entities/category.entity';
import { NoteEntity } from 'src/notes/entities/note.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class UserEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'text' })
    username!: string;

    @Exclude()
    @Column({ type: 'text' })
    password!: string;

    @OneToMany(() => NoteEntity, (note) => note.user)
    notes!: NoteEntity[];

    @OneToMany(() => CategoryEntity, (category) => category.user)
    categories!: CategoryEntity[];
}
