import {
    BadRequestException,
    ClassSerializerInterceptor,
    InternalServerErrorException,
    Module,
    ValidationPipe,
} from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { configSchema } from './config/config.schema';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IConfigs } from './config/interfaces/config.interface';
import { UserEntity } from './users/entities/user.entity';
import { NoteEntity } from './notes/entities/note.entity';
import { CategoryEntity } from './categories/entities/category.entity';
import { UsersModule } from './users/users.module';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { HashingModule } from './hashing/hashing.module';
import { SeedModule } from './seed/seed.module';

@Module({
    providers: [
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe({
                forbidNonWhitelisted: true,
                stopAtFirstError: true,
                whitelist: true,
                exceptionFactory: (errors) => {
                    const constraints = errors.at(0)?.constraints;
                    if (constraints && Object.keys(constraints).length > 0)
                        throw new BadRequestException(Object.values(constraints).at(0));
                    throw new InternalServerErrorException();
                },
            }),
        },
        {
            provide: APP_FILTER,
            useClass: AllExceptionsFilter,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: ClassSerializerInterceptor,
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
                synchronize: false,
            }),
        }),
        UsersModule,
        AuthModule,
        SeedModule,
        HashingModule,
    ],
    controllers: [HealthController],
})
export class AppModule {}
