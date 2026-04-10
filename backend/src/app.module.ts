import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { configSchema } from './config/config.schema';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IConfigs } from './config/interfaces/config.interface';
import { UserEntity } from './users/entities/user.entity';
import { NoteEntity } from './notes/entities/note.entity';
import { CategoryEntity } from './categories/entities/category.entity';
import { UsersModule } from './users/users.module';
import { APP_PIPE } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';

@Module({
    providers: [
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe({
                forbidNonWhitelisted: true,
                stopAtFirstError: true,
                whitelist: true,
            }),
        },
    ],
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            validationSchema: configSchema,
            validatePredefined: true,
            expandVariables: true,
            validationOptions: {
                allowUnknown: true,
                abortEarly: true,
            },
        }),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService<IConfigs, true>) => ({
                type: 'postgres',
                url: configService.get('POSTGRES_URI'),
                entities: [UserEntity, NoteEntity, CategoryEntity],
                autoLoadEntities: false,
                synchronize: true,
            }),
        }),
    ],
    controllers: [HealthController],
    providers: [],
})
export class AppModule {}
