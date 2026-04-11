import { Module } from '@nestjs/common';
import { UsersModule } from 'src/users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IConfigs } from 'src/config/interfaces/config.interface';
import { HashingModule } from 'src/hashing/hashing.module';

@Module({
    imports: [
        UsersModule,
        HashingModule,
        JwtModule.registerAsync({
            global: true,
            inject: [ConfigService],
            useFactory: (configService: ConfigService<IConfigs, true>) => ({
                signOptions: { expiresIn: configService.get('JWT_EXPIRATION') },
                secret: configService.get('JWT_SECRET'),
            }),
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService],
})
export class AuthModule {}
