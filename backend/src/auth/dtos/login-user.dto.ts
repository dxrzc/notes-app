import { IsDefined, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginUserDto {
    @ApiProperty({ example: 'john_doe' })
    @IsDefined()
    @IsString()
    username!: string;

    @ApiProperty({ example: 'StrongPassword123' })
    @IsDefined()
    @IsString()
    password!: string;
}
