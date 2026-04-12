import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterNotesDto {
    @ApiPropertyOptional({ example: false })
    @IsBoolean()
    @IsOptional()
    @Transform(({ value }: { value: string }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
    })
    isArchived?: boolean;

    @ApiPropertyOptional({
        format: 'uuid',
        example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    })
    @IsUUID('4')
    @IsOptional()
    categoryId?: string;
}
