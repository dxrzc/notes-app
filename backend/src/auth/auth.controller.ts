import { Body, Controller, Post } from '@nestjs/common';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { AuthService } from './auth.service';
import { AuthResponseDto } from './dtos/auth-response.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('register')
    async register(@Body() registerUserDto: RegisterUserDto): Promise<AuthResponseDto> {
        return await this.authService.register(registerUserDto);
    }

    @Public()
    @Post('login')
    async login(@Body() loginUserDto: LoginUserDto): Promise<AuthResponseDto> {
        return await this.authService.login(loginUserDto);
    }
}
