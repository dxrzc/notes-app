import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { LoginUserDto } from 'src/auth/dtos/login-user.dto';
import { VALIDATION_PIPE_OPTIONS } from 'src/common/config/validation-pipe.config';
import { UserDataGenerator } from 'src/seed/generators/user-data.generator';

const userData = new UserDataGenerator();
const metadata: ArgumentMetadata = {
    metatype: LoginUserDto,
    type: 'body',
};
const pipe = new ValidationPipe(VALIDATION_PIPE_OPTIONS);

describe('LoginUserDto', () => {
    describe('Valid data', () => {
        test('validation should pass', async () => {
            const data = {
                username: userData.username,
                password: userData.password,
            };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });
    });

    describe('password', () => {
        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = {
                    username: userData.username,
                    password: 12345678,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not defined', () => {
            test('validation should fail', async () => {
                const data = {
                    username: userData.username,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('username', () => {
        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = {
                    username: 12345,
                    password: userData.password,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not defined', () => {
            test('validation should fail', async () => {
                const data = {
                    password: userData.password,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });
});
