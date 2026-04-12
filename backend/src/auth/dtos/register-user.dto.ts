import { IsDefined, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AUTH_POLICY } from '../policy/auth.policy';

export class RegisterUserDto {
    @ApiProperty({
        example: 'john_doe',
        minLength: AUTH_POLICY.USERNAME.MIN_LENGTH,
        maxLength: AUTH_POLICY.USERNAME.MAX_LENGTH,
    })
    @IsDefined()
    @IsString()
    @Matches(AUTH_POLICY.USERNAME.REGEX)
    @MaxLength(AUTH_POLICY.USERNAME.MAX_LENGTH)
    @MinLength(AUTH_POLICY.USERNAME.MIN_LENGTH)
    username!: string;

    @ApiProperty({
        example: 'StrongPassword123',
        minLength: AUTH_POLICY.PASSWORD.MIN_LENGTH,
        maxLength: AUTH_POLICY.PASSWORD.MAX_LENGTH,
    })
    @IsDefined()
    @IsString()
    @MaxLength(AUTH_POLICY.PASSWORD.MAX_LENGTH)
    @MinLength(AUTH_POLICY.PASSWORD.MIN_LENGTH)
    password!: string;
}
