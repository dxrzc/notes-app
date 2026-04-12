import { Exclude } from 'class-transformer';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { UserEntity } from 'src/users/entities/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categories')
export class CategoryEntity {
    @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ApiProperty({ example: 'work' })
    @Column({ type: 'text' })
    name!: string;

    @ApiHideProperty()
    @Exclude()
    @Column({ type: 'uuid', name: 'created_by' })
    createdBy!: string;

    @ManyToOne(() => UserEntity, (user) => user.categories, {})
    @JoinColumn({ name: 'created_by' })
    user!: UserEntity;
}
