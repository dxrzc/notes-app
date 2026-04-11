import { Exclude } from 'class-transformer';
import { UserEntity } from 'src/users/entities/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categories')
export class CategoryEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'text' })
    name!: string;

    @Exclude()
    @Column({ type: 'uuid', name: 'created_by' })
    createdBy!: string;

    @ManyToOne(() => UserEntity, (user) => user.categories, {})
    @JoinColumn({ name: 'created_by' })
    user!: UserEntity;
}
