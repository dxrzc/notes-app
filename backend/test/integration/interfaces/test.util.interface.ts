import { JwtService } from '@nestjs/jwt';
import { HashingService } from 'src/hashing/hashing.service';
import { CategoryDataGenerator } from 'src/seed/generators/category-data.generator';
import { UserDataGenerator } from 'src/seed/generators/user-data.generator';
import { CategoryEntity } from 'src/categories/entities/category.entity';
import { UserEntity } from 'src/users/entities/user.entity';
import TestAgent from 'supertest/lib/agent';
import { Repository } from 'typeorm';

export interface ITestUtil {
    client: TestAgent;
    userSeed: UserDataGenerator;
    categorySeed: CategoryDataGenerator;
    userRepository: Repository<UserEntity>;
    categoryRepository: Repository<CategoryEntity>;
    jwtService: JwtService;
    hashingService: HashingService;
    endpoints: {
        register: string;
        login: string;
        createCategory: string;
    };
}
