import { Injectable } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { RegisterUserDto } from './dtos/register-user.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthResponseDto } from './dtos/auth-response.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    async register(registerUserDto: RegisterUserDto): Promise<AuthResponseDto> {
        const user = await this.usersService.create(registerUserDto);
        const token = this.jwtService.sign({ id: user.id });
        return { user, token };
    }
}
