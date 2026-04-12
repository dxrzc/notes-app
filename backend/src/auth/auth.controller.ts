import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiCreatedResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { RegisterUserDto } from './dtos/register-user.dto';
import { LoginUserDto } from './dtos/login-user.dto';
import { AuthService } from './auth.service';
import { AuthResponseDto } from './dtos/auth-response.dto';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('register')
    @ApiCreatedResponse({ type: AuthResponseDto, description: 'User registered successfully' })
    async register(@Body() registerUserDto: RegisterUserDto): Promise<AuthResponseDto> {
        return await this.authService.register(registerUserDto);
    }

    @Public()
    @Post('login')
    @ApiCreatedResponse({ type: AuthResponseDto, description: 'User logged in successfully' })
    @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
    async login(@Body() loginUserDto: LoginUserDto): Promise<AuthResponseDto> {
        return await this.authService.login(loginUserDto);
    }
}
