import { ClassSerializerInterceptor, Module, ValidationPipe } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { configSchema } from './config/config.schema';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IConfigs } from './config/interfaces/config.interface';
import { UserEntity } from './users/entities/user.entity';
import { NoteEntity } from './notes/entities/note.entity';
import { CategoryEntity } from './categories/entities/category.entity';
import { UsersModule } from './users/users.module';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AuthGuard } from './common/guards/auth.guard';
import { AuthModule } from './auth/auth.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { HashingModule } from './hashing/hashing.module';
import { SeedModule } from './seed/seed.module';
import { VALIDATION_PIPE_OPTIONS } from './common/config/validation-pipe.config';
import { NotesService } from './notes/notes.service';
import { NotesModule } from './notes/notes.module';
import { CategoriesModule } from './categories/categories.module';

@Module({
    providers: [
        {
            provide: APP_GUARD,
            useClass: AuthGuard,
        },
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe(VALIDATION_PIPE_OPTIONS),
        },
        {
            provide: APP_FILTER,
            useClass: AllExceptionsFilter,
        },
        {
            provide: APP_INTERCEPTOR,
            useClass: ClassSerializerInterceptor,
        },
        NotesService,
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
        NotesModule,
        CategoriesModule,
    ],
    controllers: [HealthController],
})
export class AppModule {}
