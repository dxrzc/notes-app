import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { clearDatabase } from 'test/integration/utils/clear-database.util';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { testUtil } from 'test/integration/utils/test.util';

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
});

afterAll(async () => {
    await clearDatabase(app.get(DataSource));
    await app.close();
});
