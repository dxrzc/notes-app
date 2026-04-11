import { IsDefined, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { AUTH_POLICY } from '../policy/auth.policy';

export class RegisterUserDto {
    @IsDefined()
    @IsString()
    @Matches(AUTH_POLICY.USERNAME.REGEX)
    @MaxLength(AUTH_POLICY.USERNAME.MAX_LENGTH)
    @MinLength(AUTH_POLICY.USERNAME.MIN_LENGTH)
    username!: string;

    @IsDefined()
    @IsString()
    @MaxLength(AUTH_POLICY.PASSWORD.MAX_LENGTH)
    @MinLength(AUTH_POLICY.PASSWORD.MIN_LENGTH)
    password!: string;
}
