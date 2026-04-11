import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class FilterNotesDto {
    @IsBoolean()
    @IsOptional()
    @Transform(({ value }: { value: string }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
    })
    isArchived?: boolean;

    @IsUUID('4')
    @IsOptional()
    categoryId?: string;
}
