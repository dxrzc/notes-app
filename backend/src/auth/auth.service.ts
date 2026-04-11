import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthResponseDto } from './dtos/auth-response.dto';
import { HashingService } from 'src/hashing/hashing.service';
import { AUTH_POLICY } from './policy/auth.policy';
import { AUTH_MESSAGES } from './messages/auth.messages';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly hashingService: HashingService,
    ) {}

    async register(registerUserDto: RegisterUserDto): Promise<AuthResponseDto> {
        const user = await this.usersService.create(registerUserDto);
        const token = await this.jwtService.signAsync({ id: user.id });
        return { user, token };
    }

    async login(loginUserDto: LoginUserDto): Promise<AuthResponseDto> {
        this.validateCredentialConstraintsOrThrow(loginUserDto);
        const user = await this.usersService.findOneByUsername(loginUserDto.username);
        if (!user) {
            throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
        }
        const passwordMatches = await this.hashingService.compare(
            loginUserDto.password,
            user.password,
        );
        if (!passwordMatches) {
            throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
        }
        const token = await this.jwtService.signAsync({ id: user.id });
        return { user, token };
    }

    private validateCredentialConstraintsOrThrow(loginUserDto: LoginUserDto): void {
        const { username, password } = loginUserDto;
        const { USERNAME, PASSWORD } = AUTH_POLICY;
        const usernameValid =
            username.length >= USERNAME.MIN_LENGTH &&
            username.length <= USERNAME.MAX_LENGTH &&
            USERNAME.REGEX.test(username);
        const passwordValid =
            password.length >= PASSWORD.MIN_LENGTH && password.length <= PASSWORD.MAX_LENGTH;
        if (!usernameValid || !passwordValid) {
            throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
        }
    }
}
