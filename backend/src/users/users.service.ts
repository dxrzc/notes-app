import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { RegisterUserDto } from 'src/auth/dtos/register-user.dto';
import { HashingService } from 'src/hashing/hashing.service';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        private readonly hashingService: HashingService,
    ) {}

    async create(registerUserDto: RegisterUserDto): Promise<UserEntity> {
        registerUserDto.password = await this.hashingService.hash(registerUserDto.password);
        const user = this.userRepository.create(registerUserDto);
        return await this.userRepository.save(user);
    }

    async findOneByUsername(username: string): Promise<UserEntity | null> {
        return await this.userRepository.findOne({ where: { username } });
    }
}
