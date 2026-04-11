import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { clearDatabase } from 'test/integration/utils/clear-database.util';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { testUtil } from 'test/integration/utils/test.util';
import { UserDataGenerator } from 'src/seed/generators/user-data.generator';
import { CategoryDataGenerator } from 'src/seed/generators/category-data.generator';
import { NoteDataGenerator } from 'src/seed/generators/note-data.generator';
import { UserEntity } from 'src/users/entities/user.entity';
import { CategoryEntity } from 'src/categories/entities/category.entity';
import { NoteEntity } from 'src/notes/entities/note.entity';
import { HashingService } from 'src/hashing/hashing.service';
import { JwtService } from '@nestjs/jwt';

// POSTGRES_URI injected in global setup

let app: NestExpressApplication;

beforeAll(async () => {
    // Application
    const testingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = testingModule.createNestApplication();
    await app.init();

    // Client
    const client = request(app.getHttpServer());
    testUtil.client = client;

    // Test util
    testUtil.userSeed = testingModule.get(UserDataGenerator);
    testUtil.categorySeed = testingModule.get(CategoryDataGenerator);
    testUtil.noteSeed = testingModule.get(NoteDataGenerator);
    testUtil.userRepository = testingModule.get(DataSource).getRepository(UserEntity);
    testUtil.categoryRepository = testingModule.get(DataSource).getRepository(CategoryEntity);
    testUtil.noteRepository = testingModule.get(DataSource).getRepository(NoteEntity);
    testUtil.hashingService = testingModule.get(HashingService);
    testUtil.jwtService = testingModule.get(JwtService);
});

afterAll(async () => {
    await clearDatabase(app.get(DataSource));
    await app.close();
});
