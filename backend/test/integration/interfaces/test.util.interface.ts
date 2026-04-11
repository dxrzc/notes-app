import { JwtService } from '@nestjs/jwt';
import { HashingService } from 'src/hashing/hashing.service';
import { UserDataGenerator } from 'src/seed/generators/user-data.generator';
import { UserEntity } from 'src/users/entities/user.entity';
import TestAgent from 'supertest/lib/agent';
import { Repository } from 'typeorm';

export interface ITestUtil {
    client: TestAgent;
    userSeed: UserDataGenerator;
    userRepository: Repository<UserEntity>;
    jwtService: JwtService;
    hashingService: HashingService;
    endpoints: {
        register: string;
        login: string;
    };
}
