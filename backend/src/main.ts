import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { IConfigs } from './config/interfaces/config.interface';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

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
    throw error;
});
