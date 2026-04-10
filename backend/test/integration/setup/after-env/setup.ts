import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';

// POSTGRES_URI injected in global setup

let app: NestExpressApplication;

beforeAll(async () => {
    // Application
    const testingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = testingModule.createNestApplication();
    await app.init();
});

afterAll(async () => {
    await app.close();
});
