import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { IConfigs } from './config/interfaces/config.interface';
import { INestApplication } from '@nestjs/common';

let app: INestApplication | null = null;
let shuttingDown = false;

async function closeAppAndExit(error: unknown) {
    // Prevent multiple shutdown attempts
    if (shuttingDown) return;
    shuttingDown = true;
    console.error(error);
    console.error('Closing nest application and exiting process');
    if (app) {
        try {
            await app.close();
        } catch (closeError) {
            console.error(closeError);
        }
    }
    process.exit(1);
}

async function bootstrap() {
    app = await NestFactory.create(AppModule);

    const config = new DocumentBuilder()
        .setTitle('Notes API')
        .setDescription('API for managing notes and categories')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const configService = app.get<ConfigService<IConfigs, true>>(ConfigService);
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);
    app.enableCors({ origin: configService.get<string>('ORIGIN') });
    await app.listen(configService.get<number>('PORT'));
}

bootstrap().catch((error) => {
    void closeAppAndExit(error);
});

process.on('uncaughtException', (error) => {
    void closeAppAndExit(error);
});

process.on('unhandledRejection', (reason) => {
    void closeAppAndExit(reason);
});
