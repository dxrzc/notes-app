import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { RegisterUserDto } from 'src/auth/dtos/register-user.dto';
import { AUTH_POLICY } from 'src/auth/policy/auth.policy';
import { VALIDATION_PIPE_OPTIONS } from 'src/common/config/validation-pipe.config';
import { UserDataGenerator } from 'src/seed/generators/user-data.generator';

const userData = new UserDataGenerator();
const metadata: ArgumentMetadata = {
    metatype: RegisterUserDto,
    type: 'body',
};
const pipe = new ValidationPipe(VALIDATION_PIPE_OPTIONS);

describe('RegisterUserDto', () => {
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
        describe('is too short', () => {
            test('validation should fail', async () => {
                const data = {
                    username: userData.username,
                    password: 'a'.repeat(AUTH_POLICY.PASSWORD.MIN_LENGTH - 1),
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = {
                    username: userData.username,
                    password: 'a'.repeat(AUTH_POLICY.PASSWORD.MAX_LENGTH + 1),
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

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
        describe('is too short', () => {
            test('validation should fail', async () => {
                const data = {
                    username: 'a'.repeat(AUTH_POLICY.USERNAME.MIN_LENGTH - 1),
                    password: userData.password,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = {
                    username: 'a'.repeat(AUTH_POLICY.USERNAME.MAX_LENGTH + 1),
                    password: userData.password,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('does not match regex (contains uppercase)', () => {
            test('validation should fail', async () => {
                const data = {
                    username: 'ValidUser',
                    password: userData.password,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('does not match regex (contains special characters)', () => {
            test('validation should fail', async () => {
                const data = {
                    username: 'user@name',
                    password: userData.password,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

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
