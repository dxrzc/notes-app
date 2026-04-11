import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserEntity } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HashingModule } from 'src/hashing/hashing.module';

@Module({
    imports: [TypeOrmModule.forFeature([UserEntity]), HashingModule],
    providers: [UsersService],
    exports: [UsersService],
})
export class UsersModule {}
